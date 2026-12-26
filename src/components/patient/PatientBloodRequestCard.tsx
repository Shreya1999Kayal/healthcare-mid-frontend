import { useState } from "react"
import { Clock, FileText, Siren } from "lucide-react"
import { getBloodDonorContactFns } from "../../api/api-function/patient.function"
import PatientStatusBadge from "./PatientStatusBadge"
import {
  patientCardClass,
  patientDangerButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import {
  PATIENT_BLOOD_REFUND,
  patientBloodProgress,
  patientBloodRequestStatusStyles,
  patientBloodTargetLabels,
  patientBloodTargetStatusStyles,
  patientRefundStatusLabels,
} from "../../constants/patientConstants/patientCare.constants"
import { bloodComponentLabels } from "../../constants/hospitalConstants/hospitalBlood.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import {
  countPendingTargets,
  getBloodTimeLeft, // CHANGED: was getBloodHoursLeft
  getBloodProgressIndex,
  isCancellableBloodRequest,
} from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch } from "../../hooks/useRedux"
import {
  cancelBloodRequestThunk,
  cancelBloodTargetThunk,
  markBloodReceivedThunk,
} from "../../store/slice/patientBloodRequest.slice"
import type { PatientBloodRequestCardProps } from "../../types/interface/patientInterface/PatientBloodRequest.interface"
import type { PatientBloodTarget } from "../../types/type/patientType/PatientCare.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: new file, one request + progress bar + every provider row with its refund
const PatientBloodRequestCard = ({ request }: PatientBloodRequestCardProps) => {
  const dispatch = useAppDispatch()
  const [donorPhones, setDonorPhones] = useState<Record<string, string>>({})
  const [contactError, setContactError] = useState("")

  const revealDonorPhone = async (targetId: string) => {
    setContactError("")
    const response = await getBloodDonorContactFns(request.id, targetId)
    const data = response.data as { phone?: string } | undefined
    if (response.success && data?.phone) setDonorPhones((current) => ({ ...current, [targetId]: data.phone! }))
    else setContactError(response.message || "Phone is available after confirmed payment.")
  }

  const progressIndex = getBloodProgressIndex(request.status)
  const timeLeft = getBloodTimeLeft(request.expiresAt) // CHANGED: "5 days" / "3 hours"
  const canCancel = isCancellableBloodRequest(request)
  const pendingCount = countPendingTargets(request)

  const cancelOne = async (target: PatientBloodTarget) => { // CHANGED: async, waits for the answer
    if (!(await confirmAction(`Cancel the request to ${target.name}? ₹${target.refundAmount} will be refunded.`))) return // CHANGED: themed dialog
    dispatch(cancelBloodTargetThunk({ requestId: request.id, targetId: target.id }))
  }

  const cancelAll = async () => { // CHANGED: async, waits for the answer
    if (!(await confirmAction(`Cancel all ${pendingCount} pending providers? ₹${pendingCount * PATIENT_BLOOD_REFUND} will be refunded.`))) return // CHANGED: themed dialog
    dispatch(cancelBloodRequestThunk(request.id))
  }

  return (
    <article
      className={`${patientCardClass} flex flex-col gap-3 ${
        request.urgency === "emergency" && request.status === "waiting" ? "ring-2 ring-red-300" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-extrabold text-red-600">{request.group}</p>
          <p className="text-sm text-patient-muted">
            {request.units} units · {bloodComponentLabels[request.component]}
          </p>
        </div>
        <PatientStatusBadge style={patientBloodRequestStatusStyles[request.status]} />
      </div>

      {request.urgency !== "normal" && (
        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold capitalize text-white">
          <Siren size={12} /> {request.urgency}
        </span>
      )}

      {/* progress bar (hidden when closed) */}
      {progressIndex >= 0 && (
        <ol className="grid grid-cols-4 gap-1">
          {patientBloodProgress.map((step, index) => (
            <li key={step.status} className="flex flex-col gap-1">
              <span className={`h-1.5 rounded-full ${index <= progressIndex ? "bg-patient-primary" : "bg-patient-border"}`} />
              <span className={`text-[11px] font-semibold ${index <= progressIndex ? "text-patient-navy" : "text-patient-muted"}`}>
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      )}

      {request.status === "waiting" && timeLeft && (
        <p className="flex items-center gap-1 text-xs font-semibold text-amber-700">
          <Clock size={12} /> Waiting for a reply · {timeLeft} left {/* CHANGED */}
        </p>
      )}

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-xs text-patient-muted">Patient</dt>
          <dd className="font-semibold text-patient-navy">{request.patient}</dd>
        </div>
        <div>
          <dt className="text-xs text-patient-muted">Hospital</dt>
          <dd className="font-semibold text-patient-navy">{request.hospitalName}</dd>
        </div>
        <div>
          <dt className="text-xs text-patient-muted">Needed by</dt>
          <dd className="font-semibold text-patient-navy">{formatPatientDate(request.requiredBy)}</dd>
        </div>
        <div>
          <dt className="text-xs text-patient-muted">Requested on</dt>
          <dd className="font-semibold text-patient-navy">{formatPatientDate(request.requestedOn)}</dd>
        </div>
        <div>
          <dt className="text-xs text-patient-muted">Paid</dt>
          <dd className="font-semibold text-patient-navy">₹{request.totalAmount}</dd>
          {/* CHANGED: split */}
          <dd className="text-xs text-patient-muted">
            Units ₹{request.unitAmount} + providers ₹{request.providerAmount}
          </dd>
        </div>
      </dl>

      {/* CHANGED: nobody accepted -> unit charge back */}
      {request.unitRefundStatus !== "none" && (
        <p
          className={`rounded-md px-3 py-2 text-xs font-semibold ${
            request.unitRefundStatus === "failed" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          Unit charge ₹{request.unitAmount} {patientRefundStatusLabels[request.unitRefundStatus]}
        </p>
      )}

      {request.note && <p className="text-sm italic text-patient-muted">"{request.note}"</p>}

      {/* uploaded files */}
      <div className="flex flex-wrap gap-4 text-sm">
        {request.prescriptionUrl && (
          <a href={request.prescriptionUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-patient-primary hover:underline">
            <FileText size={14} /> Prescription
          </a>
        )}
        {request.testReportUrl && (
          <a href={request.testReportUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-patient-primary hover:underline">
            <FileText size={14} /> Blood group report
          </a>
        )}
      </div>

      {/* provider rows */}
      <div className="flex flex-col gap-2 border-t border-patient-border pt-3">
        <p className="text-xs font-semibold uppercase text-patient-muted">Providers ({request.targets.length})</p>
        {request.targets.map((target) => (
          <div key={target.id} className="flex flex-col gap-1 rounded-lg bg-patient-bg px-3 py-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-patient-navy">{target.name}</p>
                <p className="text-xs text-patient-muted">
                  {patientBloodTargetLabels[target.targetType]}
                  {target.city && ` · ${target.city}`}
                </p>
              </div>
              <PatientStatusBadge style={patientBloodTargetStatusStyles[target.status]} />
            </div>

            {target.status === "rejected" && target.rejectReason && (
              <p className="text-xs text-red-600">Reason: {target.rejectReason}</p>
            )}
            {target.status === "donated" && target.donatedAt && (
              <p className="text-xs font-semibold text-emerald-700">Donated on {formatPatientDate(target.donatedAt.slice(0, 10))}</p>
            )}

            {target.targetType === "donor" && target.status === "pending" && (
              <p className="text-xs text-patient-muted">Donor contact is available after acceptance.</p>
            )}
            {target.targetType === "donor" && target.status !== "pending" && target.status !== "rejected" && target.status !== "expired" && target.status !== "cancelled" && target.status !== "autoCancelled" && (
              donorPhones[target.id] ? (
                <a className="text-sm font-semibold text-patient-primary" href={`tel:${donorPhones[target.id]}`}>{donorPhones[target.id]}</a>
              ) : (
                <button type="button" onClick={() => void revealDonorPhone(target.id)} className="self-start text-xs font-semibold text-patient-primary hover:underline">
                  View donor phone
                </button>
              )
            )}

            {target.refundStatus !== "none" && (
              <p className={`text-xs font-semibold ${target.refundStatus === "failed" ? "text-red-600" : "text-emerald-700"}`}>
                ₹{target.refundAmount} {patientRefundStatusLabels[target.refundStatus]}
              </p>
            )}

            {canCancel && target.status === "pending" && (
              <button type="button" onClick={() => cancelOne(target)} className="self-start text-xs font-semibold text-red-600 hover:underline">
                Cancel this provider
              </button>
            )}
          </div>
        ))}
      </div>
      {contactError && <p className="text-xs font-semibold text-red-600" role="alert">{contactError}</p>}

      {canCancel && pendingCount > 1 && (
        <button type="button" onClick={cancelAll} className={`${patientDangerButtonClass} self-start`}>
          Cancel all pending
        </button>
      )}

      {request.status === "delivered" && !request.receivedAt && (
        <button type="button" onClick={() => dispatch(markBloodReceivedThunk(request.id))} className={`${patientPrimaryButtonClass} self-start`}>
          I received the blood
        </button>
      )}
      {request.receivedAt && <p className="text-sm font-semibold text-emerald-700">You confirmed you received it.</p>}
    </article>
  )
}

export default PatientBloodRequestCard
