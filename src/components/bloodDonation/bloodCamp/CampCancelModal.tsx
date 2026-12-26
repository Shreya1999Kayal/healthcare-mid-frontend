import type { FormEvent } from "react"
import BloodBankFormField from "../bloodBank/BloodBankFormField"
import type { CampCancelModalProps } from "../../../types/interface/blood/campInterface/CampEvent.interface"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"

// CHANGED: cancel a camp with a reason (no useState - value comes from the slice)
const CampCancelModal = ({ camp, reason, error, isLoading, onChange, onSave, onClose }: CampCancelModalProps) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSave()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="cancel-camp-title">
      <form onSubmit={handleSubmit} className={`${bloodBankCardClass} flex w-full max-w-sm flex-col gap-4`}>
        <div>
          <h2 id="cancel-camp-title" className="text-lg font-bold text-blood-navy">Cancel camp</h2>
          <p className="text-sm text-blood-muted">{camp.title} · {camp.date}</p>
        </div>

        <BloodBankFormField label="Reason" required>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g. Venue not available"
            className={`${bloodBankFieldClass} w-full`}
          />
        </BloodBankFormField>
        {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isLoading} className={primaryButtonClass}>
            Cancel camp
          </button>
          <button type="button" onClick={onClose} className={outlineButtonClass}>
            Keep camp
          </button>
        </div>
      </form>
    </div>
  )
}

export default CampCancelModal
