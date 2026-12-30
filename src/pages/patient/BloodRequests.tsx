import { useEffect, useRef } from "react"
import { useOutletContext } from "react-router-dom"
import { Plus } from "lucide-react"
import PatientBloodRequestForm from "../../components/patient/PatientBloodRequestForm"
import PatientBloodProviderPicker from "../../components/patient/PatientBloodProviderPicker" // CHANGED
import PatientBloodRequestCard from "../../components/patient/PatientBloodRequestCard" // CHANGED
import {
  patientCardClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants" // CHANGED: patientFieldClass removed
import {
  PATIENT_ALL,
  PATIENT_BLOOD_POLL_MS,
  patientBloodRequestTabs,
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
  // CHANGED: requests of one tab, used for the list and for the count
  const getTabRequests = (status: string) =>
    requests.filter(
      (request) =>
        status === PATIENT_ALL || request.status === status || request.targets.some((target) => target.status === status),
    )
  const shownRequests = getTabRequests(statusFilter)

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

      {/* CHANGED: pill tabs with count, only one background class at a time */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter blood requests">
        {patientBloodRequestTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab.value}
            onClick={() => dispatch(setBloodStatusFilter(tab.value))}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${
              statusFilter === tab.value
                ? "border-patient-primary bg-patient-primary text-white"
                : "border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
            }`}
          >
            {tab.label} ({getTabRequests(tab.value).length})
          </button>
        ))}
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
