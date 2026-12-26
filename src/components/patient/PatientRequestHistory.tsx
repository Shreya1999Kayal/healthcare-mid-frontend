import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import {
  emergencyRequestStatusClass,
  emergencyRequestStatusLabel,
  emergencyRequestTypeLabel,
} from "../../constants/patientConstants/patientEmergencyRequest.constants"
import { formatClock } from "../../services/helper/common/map.helper"
import { toDateOnly } from "../../services/helper/patientHelper/patientCare.helper"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { isOpenRequest } from "../../services/helper/patientHelper/patientEmergencyRequest.helper"
import { useAppSelector } from "../../hooks/useRedux"

const HISTORY_LIMIT = 10

// CHANGED: new file - closed requests, read only (no Cancel / Share location)
const PatientRequestHistory = () => {
  const requests = useAppSelector((state) => state.patientEmergencyRequest.requests)
  const closedRequests = requests.filter((request) => !isOpenRequest(request)).slice(0, HISTORY_LIMIT)

  if (closedRequests.length === 0) return null

  return (
    <div className={`${patientCardClass} flex flex-col gap-3`}>
      <h2 className="text-lg font-bold text-patient-navy">Past requests</h2>
      {closedRequests.map((request) => (
        <div key={request.id} className="flex flex-col gap-1 rounded-xl border border-patient-border p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-bold text-patient-navy">{emergencyRequestTypeLabel[request.type]}</p>
              <p className="text-xs text-patient-muted">
                {request.hospitalName} · {request.branchName} · {formatPatientDate(toDateOnly(request.createdAt))},{" "}
                {formatClock(request.createdAt)}
              </p>
            </div>
            <span className={emergencyRequestStatusClass[request.status]}>
              {emergencyRequestStatusLabel[request.status]}
            </span>
          </div>
          {request.hospitalNote && <p className="text-sm text-patient-muted">Hospital: {request.hospitalNote}</p>}
          {request.status === "rejected" && (
            <p className="text-sm font-semibold text-red-600">Try another hospital or call 112.</p>
          )}
        </div>
      ))}
    </div>
  )
}

export default PatientRequestHistory
