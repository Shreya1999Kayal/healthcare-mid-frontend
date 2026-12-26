import { RotateCcw, X } from "lucide-react"
import { hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { doctorRequestStatusStyles } from "../../constants/hospitalConstants/hospitalDoctor.constants"
import { getDoctorInitials } from "../../services/helper/hospitalHelper/hospitalDoctor.helper"
import type { HospitalDoctorRequestsProps } from "../../types/interface/hospitalInterface/HospitalDoctor.interface"

// CHANGED: new file - doctors waiting for admin, and rejected ones (with reason + Resend)
const HospitalDoctorRequests = ({ requests, busyId, onCancel, onResend }: HospitalDoctorRequestsProps) => {
  return (
    <section className={`${hospitalCardClass} flex flex-col gap-3`}>
      <div>
        <h2 className="text-lg font-bold text-hospital-navy">Requests</h2>
        <p className="text-xs text-hospital-muted">A doctor joins your hospital only after admin approves.</p>
      </div>

      <ul className="flex flex-col gap-2">
        {requests.map((request) => {
          const style = doctorRequestStatusStyles[request.status]
          const isBusy = busyId === request.id

          return (
            <li
              key={request.linkId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-hospital-border px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-hospital-bg-soft text-xs font-bold text-hospital-primary-dark">
                  {getDoctorInitials(request.name)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-hospital-navy">{request.name}</p>
                  <p className="text-xs text-hospital-muted">
                    {request.doctorCode} · {request.specialisation} · sent{" "}
                    {new Date(request.requestedOn).toLocaleDateString("en-IN")}
                  </p>
                  {request.status === "rejected" && request.rejectReason && (
                    <p className="mt-1 text-xs text-red-600">Reason: {request.rejectReason}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.className}`}>{style.label}</span>

                {request.status === "rejected" && (
                  <button
                    type="button"
                    onClick={() => onResend(request)}
                    disabled={isBusy}
                    className="flex items-center gap-1 rounded-md bg-hospital-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-hospital-primary-dark disabled:opacity-50"
                  >
                    <RotateCcw size={14} /> Resend
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onCancel(request)}
                  disabled={isBusy}
                  aria-label={request.status === "pending" ? `Cancel request for ${request.name}` : `Remove ${request.name}`}
                  className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <X size={14} />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default HospitalDoctorRequests
