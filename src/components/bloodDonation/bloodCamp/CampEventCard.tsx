import { Building2, MapPin, Pencil, XCircle } from "lucide-react"
import type { CampEventCardProps } from "../../../types/interface/blood/campInterface/CampEvent.interface"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { formatIsoDate } from "../../../services/helper/doctorHelper/doctorDashboard.helper"

// CHANGED: badge colour per tab; cancelled gets its own red badge
const viewBadges = {
  upcoming: { label: "Upcoming", className: "bg-sky-50 text-sky-700" },
  today: { label: "Today", className: "bg-amber-50 text-amber-700" },
  past: { label: "Held", className: "bg-emerald-50 text-emerald-700" },
}

const smallButtonClass =
  "flex w-fit items-center gap-2 rounded-md border border-blood-primary px-3 py-1.5 text-xs font-semibold text-blood-primary-dark hover:bg-blood-bg-soft"

// CHANGED: today prop + getCampView removed (camp.view comes from the backend); + cancel and units buttons
const CampEventCard = ({ camp, onEdit, onCancel }: CampEventCardProps) => {
  const isCancelled = camp.status === "cancelled"
  const badge = isCancelled ? { label: "Cancelled", className: "bg-red-50 text-red-700" } : viewBadges[camp.view]
  const canEdit = !isCancelled && camp.view !== "past" // upcoming / today

  return (
    <article className={`${bloodBankCardClass} flex flex-col gap-3 ${isCancelled ? "opacity-70" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-blood-navy">{camp.title}</h3>
          <p className="text-xs text-blood-muted">
            {formatIsoDate(camp.date)} · {camp.startTime} - {camp.endTime}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>{badge.label}</span>
      </div>

      <p className="flex items-center gap-2 text-sm text-blood-navy">
        <MapPin size={16} className="shrink-0 text-blood-primary" />
        {camp.venue}, {camp.city}
      </p>
      <p className="flex items-center gap-2 text-sm text-blood-navy">
        <Building2 size={16} className="shrink-0 text-blood-primary" />
        {camp.partnerBank ? `${camp.partnerBank.bankName} (${camp.partnerBank.city})` : "Partner bank no longer verified"}
      </p>
      {camp.note && <p className="text-sm text-blood-muted">{camp.note}</p>}
      {isCancelled && <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">Reason: {camp.cancelReason}</p>}

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-blood-bg p-3">
          <p className="text-lg font-extrabold text-blood-navy">{camp.targetUnits}</p>
          <p className="text-xs text-blood-muted">Target units</p>
        </div>
        <div className="rounded-xl bg-blood-bg p-3">
          <p className="text-lg font-extrabold text-blood-navy">{camp.unitsCollected ?? "—"}</p>
          <p className="text-xs text-blood-muted">Collected</p>
        </div>
        <div className="rounded-xl bg-blood-bg p-3">
          <p className="text-lg font-extrabold text-blood-navy">{camp.registrations}</p>
          <p className="text-xs text-blood-muted">Registered</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {canEdit && (
          <button type="button" onClick={() => onEdit(camp)} className={smallButtonClass}>
            <Pencil size={14} /> Edit
          </button>
        )}
        {canEdit && (
          <button type="button" onClick={() => onCancel(camp)} className={smallButtonClass}>
            <XCircle size={14} /> Cancel camp
          </button>
        )}
      </div>
    </article>
  )
}

export default CampEventCard
