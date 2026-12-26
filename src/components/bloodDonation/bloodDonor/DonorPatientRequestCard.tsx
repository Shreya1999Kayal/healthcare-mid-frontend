import { useState, type FormEvent } from "react"
import { CalendarDays, MapPin, Phone, UserRound } from "lucide-react"
import { donorCardClass, donorFieldClass, donorOutlineButtonClass, donorPrimaryButtonClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { formatDonorDate } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import type { DonorPatientRequest } from "../../../types/type/blood/donorType/DonorPatientRequest.type"

type Props = {
  request: DonorPatientRequest
  isSubmitting: boolean
  onAccept: () => void
  onReject: (reason: string) => void
  onCancel: (reason: string) => void // CHANGED
  onDonated: () => void
}

const DonorPatientRequestCard = ({ request, isSubmitting, onAccept, onReject, onCancel, onDonated }: Props) => {
  const [reason, setReason] = useState("")
  const [showReject, setShowReject] = useState(false)
  const submitReject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (request.status === "accepted") onCancel(reason.trim()) // CHANGED: same reason box for cancel
    else onReject(reason.trim())
  }

  return (
    <article className={`${donorCardClass} flex flex-col gap-3`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-blood-navy">{request.group} · {request.units} unit{request.units === 1 ? "" : "s"}</h2>
          <p className="text-sm capitalize text-blood-muted">{request.component.replaceAll("-", " ")} · {request.urgency}</p>
        </div>
        <span className="rounded-full bg-blood-bg-soft px-3 py-1 text-xs font-semibold capitalize text-blood-primary-dark">{request.status}</span>
      </div>

      <p className="flex items-center gap-2 text-sm text-blood-muted"><CalendarDays size={16} /> Needed by {formatDonorDate(request.requiredBy)}</p>
      <p className="flex items-center gap-2 text-sm text-blood-muted"><MapPin size={16} /> {request.hospitalName}{request.hospitalCity ? ` · ${request.hospitalCity}` : ""}</p>
      <p className="flex items-center gap-2 text-sm text-blood-muted"><UserRound size={16} /> {request.patient}</p>
      {request.patientPhone && <p className="flex items-center gap-2 text-sm text-blood-navy"><Phone size={16} /> <a className="underline" href={`tel:${request.patientPhone}`}>{request.patientPhone}</a></p>}
      {request.note && <p className="text-sm text-blood-muted">{request.note}</p>}
      {request.expiresAt && request.status === "pending" && <p className="text-xs text-blood-muted">Reply by {new Date(request.expiresAt).toLocaleDateString()}</p>}

      {request.status === "pending" && !showReject && <div className="mt-1 flex flex-wrap gap-2">
        <button type="button" disabled={isSubmitting} onClick={onAccept} className={donorPrimaryButtonClass}>Accept</button>
        <button type="button" disabled={isSubmitting} onClick={() => setShowReject(true)} className={donorOutlineButtonClass}>Reject</button>
      </div>}
      {["pending", "accepted"].includes(request.status) && showReject && <form className="flex flex-col gap-2" onSubmit={submitReject}>
        <label className="text-sm font-medium text-blood-navy" htmlFor={`reject-${request.id}`}>{request.status === "accepted" ? "Reason for cancelling" : "Reason for rejecting"}</label>
        <textarea id={`reject-${request.id}`} required minLength={3} maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} className={donorFieldClass} rows={2} />
        <div className="flex gap-2">
          <button type="submit" disabled={isSubmitting || reason.trim().length < 3} className={donorPrimaryButtonClass}>{request.status === "accepted" ? "Cancel request" : "Submit rejection"}</button>
          <button type="button" disabled={isSubmitting} onClick={() => setShowReject(false)} className={donorOutlineButtonClass}>Back</button>
        </div>
      </form>}
      {/* CHANGED: + "I can't donate" while accepted */}
      {["accepted", "dispatched"].includes(request.status) && !showReject && <div className="mt-1 flex flex-wrap gap-2">
        <button type="button" disabled={isSubmitting} onClick={onDonated} className={donorPrimaryButtonClass}>Mark donated</button>
        {request.status === "accepted" && <button type="button" disabled={isSubmitting} onClick={() => setShowReject(true)} className={donorOutlineButtonClass}>I can't donate</button>}
      </div>}
      {request.rejectReason && <p className="text-sm text-blood-muted">Reason: {request.rejectReason}</p>}
    </article>
  )
}

export default DonorPatientRequestCard
