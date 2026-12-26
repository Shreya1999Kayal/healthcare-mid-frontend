import type { FormEvent } from "react"
import BloodBankFormField from "../bloodBank/BloodBankFormField"
import { bloodGroups } from "../../../constants/public/bloods.constants"
import { campDonorGenders } from "../../../constants/blood/campConstants/campDonor.constants"
import type { CampOutsiderModalProps } from "../../../types/interface/blood/campInterface/CampDonor.interface"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"

// CHANGED: new - walk-in donor without a Seva account
const CampOutsiderModal = ({ form, errors, isLoading, onChange, onSave, onClose }: CampOutsiderModalProps) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSave()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="outsider-title">
      <form onSubmit={handleSubmit} className={`${bloodBankCardClass} flex w-full max-w-md flex-col gap-4`}>
        <div>
          <h2 id="outsider-title" className="text-lg font-bold text-blood-navy">Add outsider</h2>
          <p className="text-sm text-blood-muted">For donors who are not on Seva. Seva donors must be invited.</p>
        </div>

        <BloodBankFormField label="Name" required>
          <input value={form.name} onChange={(e) => onChange("name", e.target.value)} className={`${bloodBankFieldClass} w-full`} />
          {errors.name && <span className="text-xs text-red-600">{errors.name}</span>}
        </BloodBankFormField>

        <BloodBankFormField label="Phone" required>
          <input type="tel" maxLength={10} value={form.phone} onChange={(e) => onChange("phone", e.target.value)} className={`${bloodBankFieldClass} w-full`} />
          {errors.phone && <span className="text-xs text-red-600">{errors.phone}</span>}
        </BloodBankFormField>

        <div className="grid grid-cols-3 gap-3">
          <BloodBankFormField label="Blood group" required>
            <select value={form.bloodGroup} onChange={(e) => onChange("bloodGroup", e.target.value)} className={`${bloodBankFieldClass} w-full`}>
              <option value="">Choose</option>
              {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
            </select>
            {errors.bloodGroup && <span className="text-xs text-red-600">{errors.bloodGroup}</span>}
          </BloodBankFormField>

          <BloodBankFormField label="Age" required>
            <input type="number" min={18} max={65} value={form.age} onChange={(e) => onChange("age", e.target.value)} className={`${bloodBankFieldClass} w-full`} />
            {errors.age && <span className="text-xs text-red-600">{errors.age}</span>}
          </BloodBankFormField>

          <BloodBankFormField label="Gender" required>
            <select value={form.gender} onChange={(e) => onChange("gender", e.target.value)} className={`${bloodBankFieldClass} w-full`}>
              <option value="">Choose</option>
              {campDonorGenders.map((gender) => <option key={gender} value={gender}>{gender}</option>)}
            </select>
            {errors.gender && <span className="text-xs text-red-600">{errors.gender}</span>}
          </BloodBankFormField>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isLoading} className={primaryButtonClass}>Add donor</button>
          <button type="button" onClick={onClose} className={outlineButtonClass}>Close</button>
        </div>
      </form>
    </div>
  )
}

export default CampOutsiderModal
