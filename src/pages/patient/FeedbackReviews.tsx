import { useEffect } from "react"
import { Info } from "lucide-react"
import PatientReviewForm from "../../components/patient/PatientReviewForm"
import PatientReviewAppointmentCard from "../../components/patient/PatientReviewAppointmentCard"
import PatientReviewCard from "../../components/patient/PatientReviewCard"
import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientReviewTabs, patientReviewTargetTabs } from "../../constants/patientConstants/patientCare.constants" // CHANGED
import { hasErrors } from "../../services/helper/patientHelper/patientDashboard.helper"
import { validateReviewForm, getReviewSourceId } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  closeReviewForm,
  createReviewThunk,
  deleteReviewThunk,
  getMyReviewsThunk,
  getReviewAppointmentsThunk,
  openReviewForm,
  setReviewErrors,
  setReviewField,
  setReviewTab,
  setReviewTarget, // CHANGED
} from "../../store/slice/patientReview.slice"
import type { PatientReviewTab } from "../../types/type/patientType/PatientCare.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: API instead of mock data, no useState (all in patientReview.slice)
// doctors + hospitals (completed appointments) and blood banks (delivered blood requests)
const FeedbackReviews = () => {
  const dispatch = useAppDispatch()
  const { reviews, appointments, isLoading, isSaving, deletingId, error, message, tab, target, form, formErrors } =
    useAppSelector((state) => state.patientReview) // CHANGED: target

  // CHANGED: both lists fresh every time
  useEffect(() => {
    dispatch(getReviewAppointmentsThunk())
    dispatch(getMyReviewsThunk())
    dispatch(closeReviewForm())
  }, [dispatch])

  // CHANGED: find by type + source id (appointment or blood request)
  const formAppointment = appointments.find(
    (item) => item.targetType === form.targetType && getReviewSourceId(item) === getReviewSourceId(form),
  )

  // CHANGED: Write tab shows only the picked type
  const targetAppointments = appointments.filter((item) => item.targetType === target)

  const countTab = (value: PatientReviewTab) => (value === "write" ? appointments.length : reviews.length)

  const submit = () => {
    const found = validateReviewForm(form)
    if (hasErrors(found)) {
      dispatch(setReviewErrors(found))
      return
    }
    dispatch(createReviewThunk(form))
  }

  const remove = async (id: string) => { // CHANGED: async, waits for the answer
    if (await confirmAction("Delete this review?")) { // CHANGED: themed dialog
      dispatch(deleteReviewThunk(id))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Feedback and reviews</h1>
        <p className="text-sm text-patient-muted">
          Review doctors and hospitals after completed appointments, blood banks after delivery, and donors after donation.
        </p>
      </div>

      {/* CHANGED: text matches the backend rules */}
      <div className="flex items-start gap-3 rounded-xl border border-patient-border bg-patient-bg-soft/60 p-4 text-sm text-patient-navy">
        <Info size={18} className="mt-0.5 shrink-0 text-patient-primary-dark" />
        <p>
          {/* CHANGED */}
          You can review a doctor (and the hospital if the visit was at one) after a completed appointment, a blood bank
          or hospital after it delivers your blood request, and a donor after donating to your request, once each. The admin checks each review before it is published. You can
          delete it only while it is waiting for the admin.
        </p>
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}
      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      {/* CHANGED: tab pills, same as Follow-ups */}
      <div className="flex flex-wrap gap-2">
        {patientReviewTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setReviewTab(option.value))}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === option.value
                ? "bg-patient-primary text-white"
                : "border border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
            }`}
          >
            {option.label} ({countTab(option.value)})
          </button>
        ))}
      </div>

      {/* CHANGED: Doctor / Hospital pills, only in the Write tab */}
      {tab === "write" && (
        <div className="flex flex-wrap gap-2">
          {patientReviewTargetTabs.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => dispatch(setReviewTarget(option.value))}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                target === option.value
                  ? "bg-patient-primary-dark text-white"
                  : "border border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
              }`}
            >
              {option.label} ({appointments.filter((item) => item.targetType === option.value).length})
            </button>
          ))}
        </div>
      )}

      {/* CHANGED: form opens for one appointment */}
      {formAppointment && (
        <PatientReviewForm
          appointment={formAppointment}
          values={form}
          errors={formErrors}
          isSaving={isSaving}
          onChange={(field) => dispatch(setReviewField(field))}
          onSubmit={submit}
          onCancel={() => dispatch(closeReviewForm())}
        />
      )}

      {isLoading ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>Loading...</p>
      ) : tab === "write" ? (
        targetAppointments.length === 0 ? ( // CHANGED
          <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>
            {/* CHANGED */}
            {target === "hospital"
              ? "No hospital visits or delivered blood to review."
              : target === "bloodBank"
                ? "No delivered blood requests to review."
                : target === "donor"
                  ? "No donor donations to review yet."
                  : "No completed appointments to review."}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {targetAppointments.map((appointment) => (
              <PatientReviewAppointmentCard
                key={`${getReviewSourceId(appointment)}-${appointment.targetType}`} // CHANGED: blood items have no appointmentId
                appointment={appointment}
                // CHANGED: isBlood added
                onWrite={(id, targetType) =>
                  dispatch(openReviewForm({ appointmentId: id, targetType: targetType, isBlood: Boolean(appointment.bloodRequestId) }))
                }
              />
            ))}
          </div>
        )
      ) : reviews.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>You haven't written any reviews yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <PatientReviewCard
              key={review._id}
              review={review}
              isDeleting={deletingId === review._id}
              onDelete={remove}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default FeedbackReviews
