import { ALL_GROUPS, bloodGroups } from "../../../constants/public/bloods.constants"
import { formatIsoDate } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import type { CampInviteModalProps } from "../../../types/interface/blood/campInterface/CampDonor.interface"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"

// CHANGED: new - only verified + eligible Seva donors come from the API
const CampInviteModal = ({ group, donors, selectedIds, isLoading, onGroup, onToggle, onSave, onClose }: CampInviteModalProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="invite-title">
      <div className={`${bloodBankCardClass} flex max-h-[85vh] w-full max-w-lg flex-col gap-4`}>
        <div>
          <h2 id="invite-title" className="text-lg font-bold text-blood-navy">Invite donors</h2>
          <p className="text-sm text-blood-muted">Verified Seva donors who can give blood on this camp day.</p>
        </div>

        <select value={group} onChange={(e) => onGroup(e.target.value)} aria-label="Blood group" className={bloodBankFieldClass}>
          <option value={ALL_GROUPS}>All blood groups</option>
          {bloodGroups.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>

        <div className="flex-1 overflow-y-auto rounded-md border border-blood-border">
          {donors.length === 0 ? (
            <p className="p-4 text-sm text-blood-muted">{isLoading ? "Loading donors..." : "No eligible donors right now."}</p>
          ) : (
            donors.map((donor) => (
              <label key={donor.userId} className="flex items-center gap-3 border-b border-blood-border px-4 py-3 text-sm last:border-b-0">
                <input type="checkbox" checked={selectedIds.includes(donor.userId)} onChange={() => onToggle(donor.userId)} />
                <span className="flex-1">
                  <span className="font-semibold text-blood-navy">{donor.name}</span>
                  <span className="block text-xs text-blood-muted">
                    {donor.city} · {donor.totalDonations} donation(s) · {donor.lastDonationDate ? `last ${formatIsoDate(donor.lastDonationDate)}` : "first-time"}
                  </span>
                </span>
                <span className="font-bold text-blood-primary-dark">{donor.bloodGroup}</span>
              </label>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onSave} disabled={isLoading || selectedIds.length === 0} className={primaryButtonClass}>
            Send invites ({selectedIds.length})
          </button>
          <button type="button" onClick={onClose} className={outlineButtonClass}>Close</button>
        </div>
      </div>
    </div>
  )
}

export default CampInviteModal
