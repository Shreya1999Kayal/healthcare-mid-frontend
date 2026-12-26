import BloodBankBadge from "./BloodBankBadge"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import {
  patientRequestStatusStyles,
  requestComponentLabels,
  urgencyStyles,
} from "../../../constants/blood/bloodBankConstants/bloodBankRequest.constants"
import { formatIsoDate } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import { unitsLabel } from "../../../services/helper/blood/bloodBankHelper/bloodBankRequest.helper"
import type { BloodBankPatientRequestsTableProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankRequest.interface"
import type { BloodBankPatientRequest } from "../../../types/type/blood/bloodBankType/BloodBankRequest.type"

// CHANGED: new file, requests that patients sent to this blood bank (paid ones only)
const smallButton = "rounded-md px-3 py-1.5 text-xs font-semibold"

const BloodBankPatientRequestsTable = ({ requests, onAccept, onReject, onDispatch, onDeliver }: BloodBankPatientRequestsTableProps) => {
  const renderAction = (request: BloodBankPatientRequest) => {
    if (request.status === "pending") {
      return (
        <div className="flex gap-2">
          <button type="button" onClick={() => onAccept(request)} className={`${smallButton} bg-blood-primary text-white hover:bg-blood-primary-dark`}>
            Accept
          </button>
          <button type="button" onClick={() => onReject(request)} className={`${smallButton} border border-red-300 text-red-600 hover:bg-red-50`}>
            Reject
          </button>
        </div>
      )
    }
    if (request.status === "accepted") {
      return (
        <div className="flex gap-2"> {/* CHANGED: two buttons now */}
          <button type="button" onClick={() => onDispatch(request)} className={`${smallButton} bg-indigo-600 text-white hover:bg-indigo-700`}>
            Dispatch
          </button>
          {/* CHANGED: opens the same popup as Reject */}
          <button type="button" onClick={() => onReject(request)} className={`${smallButton} border border-red-300 text-red-600 hover:bg-red-50`}>
            Can't deliver
          </button>
        </div>
      )
    }
    if (request.status === "dispatched") {
      return (
        <button type="button" onClick={() => onDeliver(request)} className={`${smallButton} bg-emerald-600 text-white hover:bg-emerald-700`}>
          Mark delivered
        </button>
      )
    }
    if (request.status === "rejected") {
      return <p className="max-w-56 text-xs text-red-600">Reason: {request.rejectReason}</p>
    }
    return <span className="text-xs text-blood-muted">—</span>
  }

  return (
    <section className={bloodBankCardClass}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-225 text-left text-sm">
          <thead>
            <tr className="border-b border-blood-border text-xs uppercase tracking-wide text-blood-muted">
              <th className="py-2 font-medium">Patient</th>
              <th className="py-2 font-medium">Blood</th>
              <th className="py-2 font-medium">Needed by</th>
              <th className="py-2 font-medium">Urgency</th>
              <th className="py-2 font-medium">Documents</th>
              <th className="py-2 font-medium">Status</th>
              <th className="py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} className="border-b border-blood-border/60 align-top last:border-0">
                <td className="py-3">
                  <p className="font-semibold text-blood-navy">{request.patient}</p>
                  <p className="text-xs text-blood-muted">Requested {formatIsoDate(request.requestedOn)}</p>
                  {/* phone comes from the backend only after accept */}
                  {request.patientPhone && <p className="text-xs text-blood-navy">Phone: {request.patientPhone}</p>}
                  {request.note && <p className="mt-1 text-xs italic text-blood-muted">"{request.note}"</p>}
                </td>
                <td className="py-3">
                  <p className="font-extrabold text-blood-primary">{request.group}</p>
                  <p className="text-xs text-blood-muted">
                    {unitsLabel(request.units)} · {requestComponentLabels[request.component]}
                  </p>
                </td>
                <td className="py-3 text-blood-navy">{formatIsoDate(request.requiredBy)}</td>
                <td className="py-3">
                  <BloodBankBadge style={urgencyStyles[request.urgency]} />
                </td>
                <td className="py-3">
                  <div className="flex flex-col gap-1 text-xs">
                    {request.prescriptionUrl && (
                      <a href={request.prescriptionUrl} target="_blank" rel="noreferrer" className="font-semibold text-blood-primary underline">
                        Prescription
                      </a>
                    )}
                    {request.testReportUrl && (
                      <a href={request.testReportUrl} target="_blank" rel="noreferrer" className="font-semibold text-blood-primary underline">
                        Test report
                      </a>
                    )}
                  </div>
                </td>
                <td className="py-3">
                  <BloodBankBadge style={patientRequestStatusStyles[request.status]} />
                </td>
                <td className="py-3">{renderAction(request)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default BloodBankPatientRequestsTable
