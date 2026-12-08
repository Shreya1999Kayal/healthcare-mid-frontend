import type { FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import HospitalFormField from "./HospitalFormField"
import { hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { HOSPITAL_PASSWORD_HINT, hospitalPasswordFields } from "../../constants/hospitalConstants/hospitalSettings.constants"
import { validateHospitalPassword } from "../../services/helper/hospitalHelper/hospitalSettings.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  setHospitalPasswordError,
  setHospitalPasswordField,
  toggleHospitalShowPasswords,
} from "../../store/slice/hospitalSettings.slice" // CHANGED
import type { HospitalPasswordFormProps } from "../../types/interface/hospitalInterface/HospitalSettings.interface"

// CHANGED: values come from Redux (no useState), the page calls the API (same as PatientPasswordForm)
const HospitalPasswordForm = ({ onSubmit }: HospitalPasswordFormProps) => {
  const dispatch = useAppDispatch()
  const { passwordForm, passwordError, showPasswords, isPasswordSaving } = useAppSelector((state) => state.hospitalSettings)

  // check the rules here first, then the page calls the API
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const problem = validateHospitalPassword(passwordForm)
    if (problem) {
      dispatch(setHospitalPasswordError(problem))
      return
    }
    onSubmit(passwordForm)
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4" noValidate>
      {hospitalPasswordFields.map((field) => (
        <HospitalFormField key={field.name} label={field.label} required>
          <input
            type={showPasswords ? "text" : "password"}
            name={field.name}
            value={passwordForm[field.name]}
            onChange={(e) => dispatch(setHospitalPasswordField({ name: field.name, value: e.target.value }))}
            autoComplete={field.name === "currentPassword" ? "current-password" : "new-password"}
            className={`${hospitalFieldClass} w-full`}
          />
        </HospitalFormField>
      ))}

      <button
        type="button"
        onClick={() => dispatch(toggleHospitalShowPasswords())}
        className="flex w-fit items-center gap-2 text-sm font-semibold text-hospital-primary-dark"
      >
        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />} {showPasswords ? "Hide passwords" : "Show passwords"}
      </button>

      <p className="text-xs text-hospital-muted">{HOSPITAL_PASSWORD_HINT}</p>
      {passwordError && <p className="text-sm font-semibold text-red-600">{passwordError}</p>}

      <button
        type="submit"
        disabled={isPasswordSaving}
        className="w-fit rounded-md bg-hospital-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-hospital-primary-dark disabled:opacity-60"
      >
        {isPasswordSaving ? "Changing..." : "Change password"}
      </button>
    </form>
  )
}

export default HospitalPasswordForm
