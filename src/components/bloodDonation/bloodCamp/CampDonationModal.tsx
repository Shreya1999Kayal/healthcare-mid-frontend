import type { FormEvent } from "react"
import BloodBankFormField from "../bloodBank/BloodBankFormField"
import { campMarkOptions } from "../../../constants/blood/campConstants/campDonor.constants"
import type { CampDonationModalProps } from "../../../types/interface/blood/campInterface/CampDonor.interface"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"

// CHANGED: was "Add donation" with a date; now attended / donated (units) / deferred (reason). No useState
const CampDonationModal = ({ donor, status, units, reason, error, isLoading, onStatus, onUnits, onReason, onSave, onClose }: CampDonationModalProps) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSave()
  }

  // an "attended" donor can only go to donated / deferred
  const options = donor.status === "attended" ? campMarkOptions.filter((option) => option.value !== "attended") : campMarkOptions

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="mark-donor-title">
      <form onSubmit={handleSubmit} className={`${bloodBankCardClass} flex w-full max-w-sm flex-col gap-4`}>
        <div>
          <h2 id="mark-donor-title" className="text-lg font-bold text-blood-navy">Mark status</h2>
          <p className="text-sm text-blood-muted">{donor.name} · {donor.bloodGroup} · {donor.campTitle}</p>
        </div>

        <div className="flex flex-col gap-2">
          {options.map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm text-blood-navy">
              <input type="radio" name="mark-status" checked={status === option.value} onChange={() => onStatus(option.value)} />
              {option.label}
            </label>
          ))}
        </div>

        {status === "donated" && (
          <BloodBankFormField label="Units donated" required>
            <input type="number" min={1} max={2} value={units} onChange={(e) => onUnits(e.target.value)} className={`${bloodBankFieldClass} w-full`} />
          </BloodBankFormField>
        )}

        {status === "deferred" && (
          <BloodBankFormField label="Reason" required>
            <textarea rows={3} value={reason} onChange={(e) => onReason(e.target.value)} placeholder="e.g. Low haemoglobin" className={`${bloodBankFieldClass} w-full`} />
          </BloodBankFormField>
        )}

        {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isLoading} className={primaryButtonClass}>Save</button>
          <button type="button" onClick={onClose} className={outlineButtonClass}>Close</button>
        </div>
      </form>
    </div>
  )
}

export default CampDonationModal
