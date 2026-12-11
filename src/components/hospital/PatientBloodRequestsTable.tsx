import { Check, Truck, PackageCheck, X } from "lucide-react"
import { hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import {
  bloodComponentLabels,
  patientRequestStatusStyles,
  urgencyStyles,
} from "../../constants/hospitalConstants/hospitalBlood.constants"
import { formatIsoDate } from "../../services/helper/hospitalHelper/hospitalDashboard.helper"
import type { PatientBloodRequestsTableProps } from "../../types/interface/hospitalInterface/HospitalBlood.interface"

// CHANGED: new file, requests that patients sent to this hospital (paid ones only)
const PatientBloodRequestsTable = ({ requests, onAccept, onReject, onDispatch, onDeliver }: PatientBloodRequestsTableProps) => {
  return (
    <section className={hospitalCardClass}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-225 text-left text-sm">
          <thead>
            <tr className="border-b border-hospital-border text-xs uppercase tracking-wide text-hospital-muted">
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
            {requests.map((request) => {
              const urgency = urgencyStyles[request.urgency]
              const status = patientRequestStatusStyles[request.status]

              return (
                <tr key={request.id} className="border-b border-hospital-border/60 align-top last:border-0">
                  <td className="py-3">
                    <p className="font-semibold text-hospital-navy">{request.patient}</p>
                    <p className="text-xs text-hospital-muted">Requested {formatIsoDate(request.requestedOn)}</p>
                    {/* phone comes from backend only after accept */}
                    {request.patientPhone && <p className="text-xs text-hospital-navy">Phone: {request.patientPhone}</p>}
                    {request.note && <p className="mt-1 text-xs italic text-hospital-muted">"{request.note}"</p>}
                  </td>
                  <td className="py-3">
                    <p className="font-extrabold text-red-600">{request.group}</p>
                    <p className="text-xs text-hospital-muted">
                      {request.units} × {bloodComponentLabels[request.component]}
                    </p>
                  </td>
                  <td className="py-3 text-hospital-navy">{formatIsoDate(request.requiredBy)}</td>
                  <td className="py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${urgency.className}`}>{urgency.label}</span>
                  </td>
                  <td className="py-3">
                    <div className="flex flex-col gap-1 text-xs">
                      {request.prescriptionUrl && (
                        <a href={request.prescriptionUrl} target="_blank" rel="noreferrer" className="font-semibold text-hospital-primary underline">
                          Prescription
                        </a>
                      )}
                      {request.testReportUrl && (
                        <a href={request.testReportUrl} target="_blank" rel="noreferrer" className="font-semibold text-hospital-primary underline">
                          Test report
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
                  </td>
                  <td className="py-3">
                    {request.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onAccept(request)}
                          className="flex items-center gap-1.5 rounded-md bg-hospital-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-hospital-primary-dark"
                        >
                          <Check size={14} /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => onReject(request)}
                          className="flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <X size={14} /> Reject
                        </button>
                      </div>
                    )}
                    {request.status === "accepted" && (
                      <button
                        type="button"
                        onClick={() => onDispatch(request)}
                        className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Truck size={14} /> Dispatch
                      </button>
                    )}
                    {request.status === "dispatched" && (
                      <button
                        type="button"
                        onClick={() => onDeliver(request)}
                        className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <PackageCheck size={14} /> Mark delivered
                      </button>
                    )}
                    {request.status === "rejected" && <p className="max-w-56 text-xs text-rose-700">Reason: {request.rejectReason}</p>}
                    {["delivered", "cancelled", "autoCancelled", "expired"].includes(request.status) && (
                      <span className="text-xs text-hospital-muted">—</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default PatientBloodRequestsTable
