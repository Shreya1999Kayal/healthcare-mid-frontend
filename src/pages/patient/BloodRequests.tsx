import { useEffect, useRef } from "react"
import { useOutletContext } from "react-router-dom"
import { Plus } from "lucide-react"
import PatientBloodRequestForm from "../../components/patient/PatientBloodRequestForm"
import PatientBloodProviderPicker from "../../components/patient/PatientBloodProviderPicker" // CHANGED
import PatientBloodRequestCard from "../../components/patient/PatientBloodRequestCard" // CHANGED
import {
  patientCardClass,
  patientFieldClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import {
  PATIENT_ALL,
  PATIENT_BLOOD_POLL_MS,
  patientBloodRequestStatusStyles,
} from "../../constants/patientConstants/patientCare.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getMyBloodRequestsThunk,
  openBloodRequestForm,
  setBloodStatusFilter,
} from "../../store/slice/patientBloodRequest.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientBloodFiles } from "../../types/type/patientType/PatientCare.type"

// CHANGED: 2 steps (form -> providers + pay), card per request, refresh every 30 s (no Socket.io)
const BloodRequests = () => {
  const { patient } = useOutletContext<PatientOutletContext>()
  const dispatch = useAppDispatch()
  const { requests, isLoading, error, statusFilter, formOpen, step, message } = useAppSelector(
    (state) => state.patientBloodRequest,
  )

  // CHANGED: the 2 uploaded files (File can't go in Redux; survives going from step 1 to step 2)
  const filesRef = useRef<PatientBloodFiles>({ prescription: null, testReport: null })

  useEffect(() => {
    dispatch(getMyBloodRequestsThunk(false))

    // CHANGED: ask again every 30 s while this page is open
    const timer = window.setInterval(() => {
      dispatch(getMyBloodRequestsThunk(true))
    }, PATIENT_BLOOD_POLL_MS)

    // CHANGED: and once more when the patient comes back to this tab
    const refreshNow = () => {
      dispatch(getMyBloodRequestsThunk(true))
    }
    window.addEventListener("focus", refreshNow)

    // leaving the page -> stop both
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("focus", refreshNow)
    }
  }, [dispatch])

  const openForm = () => {
    filesRef.current = { prescription: null, testReport: null } // fresh files
    dispatch(openBloodRequestForm(patient.profile.name))
  }

  // API already sends newest first
  const shownRequests = requests.filter((request) => statusFilter === PATIENT_ALL || request.status === statusFilter)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Blood requests</h1>
          <p className="text-sm text-patient-muted">Ask hospitals, blood banks and donors for blood and track every request.</p>
        </div>
        {!formOpen && (
          <button type="button" onClick={openForm} className={patientPrimaryButtonClass}>
            <Plus size={16} /> Request blood
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      {/* CHANGED: step 1 or step 2 */}
      {formOpen && step === 1 && <PatientBloodRequestForm filesRef={filesRef} />}
      {formOpen && step === 2 && <PatientBloodProviderPicker filesRef={filesRef} />}

      <div className={`${patientCardClass} flex flex-wrap items-center gap-3`}>
        <select
          value={statusFilter}
          onChange={(e) => dispatch(setBloodStatusFilter(e.target.value))}
          aria-label="Filter by status"
          className={patientFieldClass}
        >
          <option value={PATIENT_ALL}>All statuses</option>
          {Object.entries(patientBloodRequestStatusStyles)
            .filter(([value]) => value !== "awaitingPayment") // unpaid ones never come from the API
            .map(([value, style]) => (
              <option key={value} value={value}>
                {style.label}
              </option>
            ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-patient-muted">Loading blood requests...</p>
      ) : shownRequests.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No blood requests here.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownRequests.map((request) => (
            <PatientBloodRequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
    </div>
  )
}

export default BloodRequests
