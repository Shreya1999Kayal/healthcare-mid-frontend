import { useEffect } from "react"
import { Link, useOutletContext, useParams } from "react-router-dom"
import { ArrowLeft, Building2, Mail, MapPin, Phone, Star, Stethoscope } from "lucide-react"
import PatientAvatar from "../../components/patient/PatientAvatar"
import PatientChamberTimings from "../../components/patient/PatientChamberTimings" // CHANGED
import PatientSaveButton from "../../components/patient/PatientSaveButton" // CHANGED
import PatientPayConfirm from "../../components/patient/PatientPayConfirm" // CHANGED
import {
  patientCardClass,
  patientFieldClass,
  patientPrimaryButtonClass, // CHANGED
} from "../../constants/patientConstants/patientDashboard.constants"
import { patientSlotStatusClass } from "../../constants/patientConstants/patientDoctor.constants"
import { toDateOnly } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import { formatPatientDate, patientPath } from "../../services/helper/patientHelper/patientDashboard.helper" // CHANGED
import { formatPatientFee, getPatientTodayIso, getRatingText, joinOrDash } from "../../services/helper/patientHelper/patientDoctor.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  clearPatientSelectedDoctor,
  getPatientDoctorByIdThunk,
  getPatientDoctorReviewsThunk, // CHANGED
  getPatientDoctorSlotsThunk,
  setPatientDoctorChamber,
  setPatientDoctorDate,
} from "../../store/slice/patientDoctor.slice"
import { goToConfirmStep, pickPaymentSlot, setPaymentReason } from "../../store/slice/patientPayment.slice" // CHANGED
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"

// CHANGED: new file, one verified doctor: profile, chambers and free slots (booking comes with Appointments)
const PatientDoctorDetails = () => {
  const { patient } = useOutletContext<PatientOutletContext>()
  const { doctorId = "" } = useParams()
  const dispatch = useAppDispatch()
  const {
    selectedDoctor,
    isDoctorLoading,
    doctorError,
    selectedChamberId,
    selectedDate,
    slotPreview,
    isSlotsLoading,
    slotsError,
    reviews, // CHANGED
    isReviewsLoading,
    reviewsError,
  } = useAppSelector((state) => state.patientDoctor)

  // CHANGED: booking step, slot and reason from Redux
  const { bookingStep, selectedTime, reason } = useAppSelector((state) => state.patientPayment)

  // load the doctor; clear it when leaving the page
  useEffect(() => {
    dispatch(getPatientDoctorByIdThunk(doctorId))
    dispatch(getPatientDoctorReviewsThunk(doctorId)) // CHANGED
    return () => {
      dispatch(clearPatientSelectedDoctor())
    }
  }, [dispatch, doctorId])

  // chamber or date changed -> load slots
  useEffect(() => {
    if (doctorId && selectedChamberId && selectedDate) {
      dispatch(getPatientDoctorSlotsThunk({ doctorId, chamberId: selectedChamberId, date: selectedDate }))
    }
  }, [dispatch, doctorId, selectedChamberId, selectedDate])

  const backLink = (
    <Link to={patientPath("findDoctors", patient.id)} className="flex w-fit items-center gap-1 text-sm font-semibold text-patient-primary no-underline">
      <ArrowLeft size={16} /> Back to doctors
    </Link>
  )

  if (isDoctorLoading) return <p className="text-sm text-patient-muted">Loading doctor...</p>

  if (doctorError || !selectedDoctor) {
    return (
      <div className="flex flex-col gap-4">
        {backLink}
        <div className={`${patientCardClass} text-sm text-patient-muted`}>{doctorError ?? "Doctor not found."}</div>
      </div>
    )
  }

  const doctor = selectedDoctor

  // CHANGED: chamber shown on step 3
  const pickedChamber = doctor.chambers.find((chamber) => chamber.id === selectedChamberId)

  return (
    <div className="flex flex-col gap-6">
      {backLink}

      {/* Profile */}
      <div className={`${patientCardClass} flex flex-col gap-5 md:flex-row`}>
        {doctor.photo ? (
          <img src={doctor.photo} alt={doctor.name} className="h-28 w-28 shrink-0 rounded-full object-cover" />
        ) : (
          <PatientAvatar name={doctor.name} className="h-28 w-28 text-2xl" />
        )}

        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-patient-navy">Dr. {doctor.name}</h1>
          <p className="font-semibold text-patient-primary">
            {doctor.specialisation}
            {doctor.subSpeciality && ` · ${doctor.subSpeciality}`}
          </p>
          <p className="text-sm text-patient-muted">
            {doctor.qualification} · {doctor.medicalCollege} · {doctor.experience} years experience
          </p>
          <p className="text-sm text-patient-navy">Languages: {joinOrDash(doctor.languages)}</p>
          {/* CHANGED: rating */}
          <p className="flex items-center gap-2 text-sm text-patient-navy">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            {getRatingText(doctor.averageRating, doctor.totalReviews)}
          </p>
          {/* CHANGED: online fee hidden */}
          <p className="text-sm text-patient-navy">Fee: in-person {formatPatientFee(doctor.inPersonFee)}</p>

          {/* shown only when the doctor allows it in Settings */}
          {doctor.phone && (
            <p className="flex items-center gap-2 text-sm text-patient-navy">
              <Phone size={14} /> {doctor.phone}
            </p>
          )}
          {doctor.email && (
            <p className="flex items-center gap-2 text-sm text-patient-navy">
              <Mail size={14} /> {doctor.email}
            </p>
          )}

          {!doctor.acceptNewPatients && (
            <p className="w-fit rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">Not taking new patients right now</p>
          )}
        </div>

        <div className="md:ml-auto"> {/* CHANGED: heart on the right */}
          <PatientSaveButton favoriteType="doctor" itemId={doctor.id} />
        </div>
      </div>

      {/* About */}
      {(doctor.bio || doctor.expertise.length > 0) && (
        <div className={`${patientCardClass} flex flex-col gap-3`}>
          <h2 className="text-lg font-bold text-patient-navy">About</h2>
          {doctor.bio && <p className="text-sm text-patient-navy">{doctor.bio}</p>}
          {doctor.expertise.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {doctor.expertise.map((item) => (
                <span key={item} className="rounded-full bg-patient-bg px-3 py-1 text-xs font-semibold text-patient-primary-dark">
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CHANGED: after the About card, before the booking card */}
      <div className={`${patientCardClass} flex flex-col gap-3`}>
        <h2 className="text-lg font-bold text-patient-navy">Patient reviews</h2>
        {isReviewsLoading && <p className="text-sm text-patient-muted">Loading reviews...</p>}
        {reviewsError && <p className="text-sm text-red-600">{reviewsError}</p>}
        {!isReviewsLoading && !reviewsError && reviews.length === 0 && (
          <p className="text-sm text-patient-muted">No reviews yet.</p>
        )}
        {reviews.length > 0 && (
          <div className="flex max-h-80 flex-col gap-3 overflow-y-auto">
            {reviews.map((review) => (
              <div key={review._id} className="border-b border-patient-border/60 pb-3 last:border-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-patient-navy">
                  {review.patientName || "Patient"}
                  <Star size={14} className="fill-amber-400 text-amber-400" /> {review.rating}
                  <span className="text-xs font-normal text-patient-muted">{formatPatientDate(toDateOnly(review.createdAt))}</span>
                </p>
                <p className="text-sm text-patient-muted">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CHANGED: step 3 replaces the chamber card */}
      {bookingStep === 3 && pickedChamber ? (
        <PatientPayConfirm
          doctorId={doctorId}
          doctor={doctor}
          chamber={pickedChamber}
          date={selectedDate}
          patient={patient}
        />
      ) : (
        <div className={`${patientCardClass} flex flex-col gap-4`}>
          <h2 className="text-lg font-bold text-patient-navy">Chambers and slots</h2>

          {doctor.chambers.length === 0 ? (
            <p className="text-sm text-patient-muted">This doctor has not added any chamber yet.</p>
          ) : (
            <>
              {/* chamber pills */}
              <div className="flex flex-wrap gap-2">
                {doctor.chambers.map((chamber) => (
                  <button
                    key={chamber.id}
                    type="button"
                    onClick={() => dispatch(setPatientDoctorChamber(chamber.id))}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
                      selectedChamberId === chamber.id
                        ? "border-patient-primary bg-patient-primary text-white"
                        : "border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
                    }`}
                  >
                    {chamber.chamberType === "hospital" ? <Building2 size={15} /> : <Stethoscope size={15} />}
                    {chamber.name}
                  </button>
                ))}
              </div>

              {/* selected chamber info */}
              {doctor.chambers
                .filter((chamber) => chamber.id === selectedChamberId)
                .map((chamber) => (
                  <div key={chamber.id} className="flex flex-col gap-1 text-sm text-patient-muted">
                    <span className="flex items-center gap-2">
                      <MapPin size={14} /> {chamber.address}
                      {chamber.city && `, ${chamber.city}`}
                    </span>
                    {chamber.room && <span>Room: {chamber.room}</span>}
                    <span>Chamber fee: {formatPatientFee(chamber.fee)}</span>
                  </div>
                ))}

              {/* CHANGED: weekly timing, special days and leaves */}
              {pickedChamber && <PatientChamberTimings timings={pickedChamber.timings} />}

              {/* date */}
              <label className="flex w-fit flex-col gap-1 text-sm font-semibold text-patient-navy">
                Date
                <input
                  type="date"
                  min={getPatientTodayIso()}
                  value={selectedDate}
                  onChange={(e) => dispatch(setPatientDoctorDate(e.target.value))}
                  className={patientFieldClass}
                />
              </label>

              {/* slots */}
              {isSlotsLoading && <p className="text-sm text-patient-muted">Loading slots...</p>}
              {slotsError && <p className="text-sm text-red-600">{slotsError}</p>}

              {!isSlotsLoading && slotPreview && (
                <div className="flex flex-col gap-3">
                  <div className={`rounded-md border px-3 py-2 text-sm ${patientSlotStatusClass[slotPreview.status]}`}>
                    {slotPreview.label}
                    {slotPreview.hours && ` · ${slotPreview.hours}`}
                  </div>

                  {slotPreview.status === "open" && (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {slotPreview.slots.map((slot) => (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={slot.booked || !doctor.acceptNewPatients} // CHANGED: was always disabled
                            onClick={() => dispatch(pickPaymentSlot(slot.time))} // CHANGED: step 2
                            className={`rounded-md border px-3 py-2 text-sm ${
                              slot.booked
                                ? "border-gray-200 bg-gray-100 text-gray-400 line-through"
                                : selectedTime === slot.time
                                  ? "border-patient-primary bg-patient-primary text-white"
                                  : "border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
                            }`}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>

                      {/* CHANGED: step 2 -> reason + Continue (replaces "Booking will open soon") */}
                      {bookingStep === 2 && selectedTime && (
                        <div className="flex flex-col gap-3">
                          <label className="flex flex-col gap-1 text-sm font-semibold text-patient-navy">
                            Reason (optional)
                            <textarea
                              rows={2}
                              maxLength={300}
                              value={reason}
                              onChange={(e) => dispatch(setPaymentReason(e.target.value))}
                              className={patientFieldClass}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => dispatch(goToConfirmStep())}
                            className={`${patientPrimaryButtonClass} w-fit self-end`}
                          >
                            Continue
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default PatientDoctorDetails
