import { useEffect } from "react"
import { useOutletContext, useSearchParams } from "react-router-dom"
import { Plus, Search } from "lucide-react"
import { toast } from "sonner"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import PrescriptionForm from "../../components/doctor/PrescriptionForm"
import PrescriptionsTable from "../../components/doctor/PrescriptionsTable"
import PrescriptionView from "../../components/doctor/PrescriptionView"
import { doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { filterPrescriptionsByChamber, searchPrescriptions } from "../../services/helper/doctorHelper/doctorPrescriptions.helper"
import {
  closePrescriptionForm,
  createDoctorPrescriptionThunk,
  getDoctorPrescriptionsThunk,
  getPendingVisitsThunk,
  openPrescriptionForm,
  setPrescriptionQuery,
  setPrescriptionViewId,
  startPrescriptionEdit, // CHANGED
  updateDoctorPrescriptionThunk, // CHANGED
} from "../../store/slice/doctorPrescription.slice"
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import type { PrescriptionFormValues } from "../../types/type/doctorType/DoctorPrescriptions.type"

// CHANGED: real prescriptions from the API, no mock data and no useState
const DoctorPrescriptions = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()
  // ?appointment=<id> opens the form for that visit (sent after "Complete consultation")
  const [searchParams, setSearchParams] = useSearchParams()
  const presetId = searchParams.get("appointment") ?? ""

  const dispatch = useAppDispatch()
  const { prescriptions, pendingVisits, isLoading, isSaving, error, query, viewId, showForm, editingId } = useAppSelector( // CHANGED: + editingId
    (state) => state.doctorPrescription,
  )

  const visible = searchPrescriptions(filterPrescriptionsByChamber(prescriptions, chamberId), query)
  const viewing = prescriptions.find((prescription) => prescription.id === viewId)
  const editing = prescriptions.find((prescription) => prescription.id === editingId) // CHANGED

  // CHANGED: load list + visits that still need a prescription
  useEffect(() => {
    dispatch(getDoctorPrescriptionsThunk())
    dispatch(getPendingVisitsThunk())
  }, [dispatch])

  // CHANGED: coming from Consultations -> open the form straight away
  useEffect(() => {
    if (presetId) dispatch(openPrescriptionForm())
  }, [dispatch, presetId])

  const closeForm = () => {
    dispatch(closePrescriptionForm())
    if (presetId) setSearchParams({}, { replace: true })
  }

  // CHANGED: PUT, without appointmentId
  const updatePrescription = async (id: string, values: PrescriptionFormValues) => {
    const data = {
      diagnosis: values.diagnosis,
      medicines: values.medicines,
      advice: values.advice,
      followUpDate: values.followUpDate,
    }
    const response = await dispatch(updateDoctorPrescriptionThunk({ id, data }))
    if (updateDoctorPrescriptionThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not update the prescription.")
    }
  }

  const savePrescription = async (values: PrescriptionFormValues) => {
    // CHANGED: editing -> update, otherwise create
    if (editing) {
      await updatePrescription(editing.id, values)
      return
    }
    const response = await dispatch(createDoctorPrescriptionThunk(values))
    if (createDoctorPrescriptionThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      if (presetId) setSearchParams({}, { replace: true })
    } else {
      toast.error(response.payload?.message ?? "Could not save the prescription.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Prescriptions</h1>
          <p className="text-sm text-doctor-muted" aria-live="polite">
            {visible.length} {visible.length === 1 ? "prescription" : "prescriptions"}
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => dispatch(openPrescriptionForm())}
            className="flex items-center gap-2 rounded-md bg-doctor-primary px-4 py-2 text-sm font-semibold text-white hover:bg-doctor-primary-dark"
          >
            <Plus size={16} /> New prescription
          </button>
        )}
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      {showForm && (
        <PrescriptionForm
          key={editingId ?? `${presetId}-${pendingVisits.length}`} // CHANGED: form resets when another one is edited
          visits={pendingVisits}
          initialAppointmentId={presetId}
          prescription={editing} // CHANGED
          isSaving={isSaving}
          onSave={savePrescription}
          onCancel={closeForm}
        />
      )}

      <label className="relative w-full sm:w-72">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-doctor-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => dispatch(setPrescriptionQuery(event.target.value))}
          placeholder="Search patient name"
          aria-label="Search patient name"
          className={`${doctorFieldClass} w-full pl-9`}
        />
      </label>

      {isLoading ? (
        <p className="text-sm text-doctor-muted">Loading prescriptions...</p>
      ) : visible.length > 0 ? (
        <PrescriptionsTable
          prescriptions={visible}
          onView={(id) => dispatch(setPrescriptionViewId(id))}
          onEdit={(id) => dispatch(startPrescriptionEdit(id))} // CHANGED
        />
      ) : (
        <DoctorEmptyState
          title="No prescriptions yet"
          message={query ? "Try another name or choose All chambers." : "Complete a consultation, then write its prescription."}
          actionLabel={query ? "Clear search" : undefined}
          onAction={() => dispatch(setPrescriptionQuery(""))}
        />
      )}

      {viewing && <PrescriptionView prescription={viewing} onClose={() => dispatch(setPrescriptionViewId(null))} />}
    </div>
  )
}

export default DoctorPrescriptions