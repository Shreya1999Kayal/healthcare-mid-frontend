import type { FormEvent } from "react" // CHANGED: useState and ChangeEvent removed
import { Eye, EyeOff } from "lucide-react"
import BloodBankFormField from "./BloodBankFormField"
import { bloodBankFieldClass, primaryButtonClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { BLOOD_BANK_PASSWORD_HINT, bloodBankPasswordFields } from "../../../constants/blood/bloodBankConstants/bloodBankSettings.constants" // CHANGED: + hint
import { validateBloodBankPassword } from "../../../services/helper/blood/bloodBankHelper/bloodBankSettings.helper"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import {
  setBloodBankPasswordError,
  setBloodBankPasswordField,
  toggleBloodBankShowPasswords,
} from "../../../store/slice/bloodBankSettings.slice" // CHANGED
import type { BloodBankPasswordFormProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankSettings.interface" // CHANGED

// CHANGED: values come from Redux (no useState), the page calls the API (same as HospitalPasswordForm)
const BloodBankPasswordForm = ({ onSubmit }: BloodBankPasswordFormProps) => {
  const dispatch = useAppDispatch()
  const { passwordForm, passwordError, showPasswords, isPasswordSaving } = useAppSelector((state) => state.bloodBankSettings)

  // CHANGED: check the rules here first, then the page calls the API (was "UI only: no backend yet")
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const problem = validateBloodBankPassword(passwordForm)
    if (problem) {
      dispatch(setBloodBankPasswordError(problem))
      return
    }
    onSubmit(passwordForm)
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4" noValidate>
      {bloodBankPasswordFields.map((field) => (
        <BloodBankFormField key={field.name} label={field.label} required>
          <input
            type={showPasswords ? "text" : "password"}
            name={field.name}
            value={passwordForm[field.name]}
            onChange={(e) => dispatch(setBloodBankPasswordField({ name: field.name, value: e.target.value }))} // CHANGED: Redux
            autoComplete={field.name === "currentPassword" ? "current-password" : "new-password"} // CHANGED: new field name
            className={`${bloodBankFieldClass} w-full`}
          />
        </BloodBankFormField>
      ))}

      <button
        type="button"
        onClick={() => dispatch(toggleBloodBankShowPasswords())} // CHANGED: Redux
        className="flex w-fit items-center gap-2 text-sm font-semibold text-blood-primary-dark"
      >
        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />} {showPasswords ? "Hide passwords" : "Show passwords"}
      </button>

      <p className="text-xs text-blood-muted">{BLOOD_BANK_PASSWORD_HINT}</p> {/* CHANGED: backend rules */}
      {passwordError && <p className="text-sm font-semibold text-red-600">{passwordError}</p>}
      {/* CHANGED: fake "Password changed." message removed - success is a toast + logout in the page */}

      <button type="submit" disabled={isPasswordSaving} className={`${primaryButtonClass} w-fit disabled:opacity-60`}>
        {isPasswordSaving ? "Changing..." : "Change password"} {/* CHANGED */}
      </button>
    </form>
  )
}

export default BloodBankPasswordForm
