import { useEffect, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { Lock, Search } from "lucide-react"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import PatientDetailsModal from "../../components/doctor/PatientDetailsModal"
import PatientsTable from "../../components/doctor/PatientsTable"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { filterPatients } from "../../services/helper/doctorHelper/doctorPatients.helper"
import {
  clearPatientDetails,
  getDoctorPatientDetailsThunk,
  getDoctorPatientsThunk,
} from "../../store/slice/doctorPatient.slice"
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"

const DoctorPatients = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()
  const dispatch = useAppDispatch()
  const { patients, isLoading, error, details, detailsLoading, detailsError } = useAppSelector(
    (state) => state.doctorPatient,
  )

  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    dispatch(getDoctorPatientsThunk())
  }, [dispatch])

  const visiblePatients = filterPatients(patients, chamberId, query)

  const openPatient = (patientId: string) => {
    setSelectedId(patientId)
    dispatch(getDoctorPatientDetailsThunk(patientId))
  }

  const closePatient = () => {
    setSelectedId(null)
    dispatch(clearPatientDetails())
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Patients</h1>
          <p className="text-sm text-doctor-muted" aria-live="polite">
            {visiblePatients.length} {visiblePatients.length === 1 ? "patient" : "patients"}
          </p>
        </div>

        <label className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-doctor-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or phone"
            aria-label="Search name, email or phone"
            className={`${doctorFieldClass} w-full pl-9`}
          />
        </label>
      </div>

      {/* Access rule from the scope */}
      <div className="flex items-start gap-3 rounded-xl border border-doctor-border bg-doctor-bg-soft/60 p-4 text-sm text-doctor-navy">
        <Lock size={18} className="mt-0.5 shrink-0 text-doctor-primary-dark" />
        <p>You can see records only for patients who have booked an appointment with you. Other patients' records stay private.</p>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-doctor-muted">Loading patients...</p>
      ) : visiblePatients.length > 0 ? (
        <PatientsTable patients={visiblePatients} onView={openPatient} />
      ) : (
        <DoctorEmptyState
          title="No patients found"
          message={patients.length === 0 ? "Patients appear here after they book with you." : "Try another name or choose All chambers."}
          actionLabel={query ? "Clear search" : undefined}
          onAction={() => setQuery("")}
        />
      )}

      {selectedId && (
        <PatientDetailsModal details={details} isLoading={detailsLoading} error={detailsError} onClose={closePatient} />
      )}
    </div>
  )
}

export default DoctorPatients