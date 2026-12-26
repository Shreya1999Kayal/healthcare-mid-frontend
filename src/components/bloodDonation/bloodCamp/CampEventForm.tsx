import type { ChangeEvent, FormEvent } from "react"
import BloodBankFieldInput from "../bloodBank/BloodBankFieldInput"
import BloodBankFormField from "../bloodBank/BloodBankFormField"
import type { CampEventFormProps } from "../../../types/interface/blood/campInterface/CampEvent.interface"
import { campEventFields } from "../../../constants/blood/campConstants/campEvent.constants"
import type { CampEventFormValues } from "../../../types/type/blood/campType/CampEvent.type"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"

// CHANGED: useState removed - form + errors come from campEvent slice through props
const CampEventForm = ({ form, errors, isEditing, partnerBanks, isLoading, onChange, onSave, onClose }: CampEventFormProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    onChange(e.target.name as keyof CampEventFormValues, e.target.value)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSave()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="camp-form-title">
      <form onSubmit={handleSubmit} noValidate className={`${bloodBankCardClass} my-8 grid w-full max-w-2xl gap-4 md:grid-cols-2`}>
        <h2 id="camp-form-title" className="text-lg font-bold text-blood-navy md:col-span-2">
          {isEditing ? "Edit camp" : "New camp"}
        </h2>

        {campEventFields.map((field) => (
          <BloodBankFieldInput key={field.name} field={field} value={form[field.name]} error={errors[field.name]} onChange={handleChange} />
        ))}

        {/* CHANGED: partner bank = verified Seva blood banks (same list as camp Profile) */}
        <BloodBankFormField label="Partner blood bank" required className="md:col-span-2">
          <select name="partnerBankId" value={form.partnerBankId} onChange={handleChange} className={`${bloodBankFieldClass} w-full`}>
            <option value="">Select</option>
            {partnerBanks.map((bank) => (
              <option key={bank.id} value={bank.id}>
                {bank.bankName} ({bank.city})
              </option>
            ))}
          </select>
          {errors.partnerBankId && <span className="mt-1 block text-xs font-semibold text-red-600">{errors.partnerBankId}</span>}
        </BloodBankFormField>

        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button type="submit" disabled={isLoading} className={primaryButtonClass}>
            {isEditing ? "Save changes" : "Create camp"}
          </button>
          <button type="button" onClick={onClose} className={outlineButtonClass}>
            Close
          </button>
        </div>
      </form>
    </div>
  )
}

export default CampEventForm
