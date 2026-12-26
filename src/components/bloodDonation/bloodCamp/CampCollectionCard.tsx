import {
  bloodBankCardClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { campCollectionStatusStyles } from "../../../constants/blood/campConstants/campCollection.constants"
import type { CampCollectionCardProps } from "../../../types/interface/blood/campInterface/CampCollection.interface"
import CampCollectionUnitsGrid from "./CampCollectionUnitsGrid"

// CHANGED: one camp's saved units + buttons that depend on the status
const CampCollectionCard = ({ collection, isBusy, onRecount, onHandOver }: CampCollectionCardProps) => {
  const statusStyle = campCollectionStatusStyles[collection.status]
  const canEdit = collection.status === "saved" || collection.status === "rejected"

  return (
    <div className={`${bloodBankCardClass} flex flex-col gap-3`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-bold text-blood-navy">{collection.campTitle}</h2>
          <p className="text-sm text-blood-muted">
            {collection.campDate} · {collection.venue}
          </p>
          <p className="text-sm text-blood-muted">Bank: {collection.bankName || "—"}</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle.className}`}>
          {statusStyle.label}
        </span>
      </div>

      <CampCollectionUnitsGrid units={collection.units} />
      <p className="text-sm font-semibold text-blood-navy">Total: {collection.totalUnits} unit(s)</p>

      {collection.status === "rejected" && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">Bank's reason: {collection.rejectReason}</p>
      )}

      {/* CHANGED: donors are locked after hand over */}
      {canEdit && Boolean(collection.unmarkedDonors) && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700">
          {collection.unmarkedDonors} donor(s) are not marked yet. You can't mark them after hand over.
        </p>
      )}

      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={isBusy} onClick={() => onRecount(collection)} className={outlineButtonClass}>
            Recount
          </button>
          <button
            type="button"
            disabled={isBusy || collection.totalUnits === 0}
            onClick={() => onHandOver(collection)}
            className={primaryButtonClass}
          >
            {collection.status === "rejected" ? "Hand over again" : "Hand over to bank"}
          </button>
        </div>
      )}

      {collection.status === "handedOver" && <p className="text-sm font-semibold text-amber-700">Waiting for the bank</p>}

      {collection.status === "accepted" && collection.acceptedAt && (
        <p className="text-sm font-semibold text-emerald-700">
          Accepted on {new Date(collection.acceptedAt).toLocaleDateString()}
        </p>
      )}
    </div>
  )
}

export default CampCollectionCard
