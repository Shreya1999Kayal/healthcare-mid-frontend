import { useEffect } from "react" // CHANGED
import type { ChangeEvent, FormEvent } from "react"
import BloodBankFieldInput from "../bloodBank/BloodBankFieldInput"
import BloodBankFormField from "../bloodBank/BloodBankFormField"
import { campProfileFields } from "../../../constants/blood/campConstants/campProfile.constants"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { withHospitalOptions } from "../../../services/helper/blood/bloodBankHelper/bloodBankVerification.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { getBloodBankHospitalsThunk } from "../../../store/slice/bloodBank.slice" // CHANGED
import type { CampProfileFormProps } from "../../../types/interface/blood/campInterface/CampProfile.interface"
import type { CampProfileDetails } from "../../../types/type/blood/campType/CampProfile.type"

const CampProfileForm = ({ form, errors, partnerBanks, isLoading, onChange, onSave, onCancel }: CampProfileFormProps) => {
  // CHANGED: real hospitals for the "Linked hospital" select
  const dispatch = useAppDispatch()
  const { hospitalOptions } = useAppSelector((state) => state.bloodBank)
  const { profile } = useAppSelector((state) => state.campProfile) // saved hospital stays in the list
  useEffect(() => {
    dispatch(getBloodBankHospitalsThunk())
  }, [dispatch])

  // CHANGED: parent puts the value in Redux (was setForm in BloodBankProfileForm)
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    onChange(e.target.name as keyof CampProfileDetails, e.target.value)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSave() // parent validates and saves
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={`${bloodBankCardClass} grid gap-4 md:grid-cols-2`}>
      {campProfileFields.map((field) => (
        <BloodBankFieldInput
          key={field.name}
          field={withHospitalOptions(field, hospitalOptions, profile?.linkedHospital ?? "")} // CHANGED
          value={form[field.name]}
          error={errors[field.name]}
          onChange={handleChange}
        />
      ))}

      {/* CHANGED: partner bank - only verified Seva blood banks from the API */}
      <BloodBankFormField label="Partner blood bank" className="md:col-span-2">
        <select name="partnerBankId" value={form.partnerBankId} onChange={handleChange} className={`${bloodBankFieldClass} w-full`}>
          <option value="">No partner yet</option>
          {partnerBanks.map((bank) => (
            <option key={bank.id} value={bank.id}>
              {bank.bankName} – {bank.city}
            </option>
          ))}
        </select>
        {partnerBanks.length === 0 && <span className="mt-1 block text-xs text-blood-muted">No verified blood banks on Seva yet.</span>}
        {errors.partnerBankId && <span className="mt-1 block text-xs font-semibold text-red-600">{errors.partnerBankId}</span>}
      </BloodBankFormField>

      <div className="flex flex-wrap gap-3 md:col-span-2">
        <button type="submit" disabled={isLoading} className={primaryButtonClass}>
          {isLoading ? "Saving..." : "Save profile"}
        </button>
        <button type="button" onClick={onCancel} className={outlineButtonClass}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default CampProfileForm
