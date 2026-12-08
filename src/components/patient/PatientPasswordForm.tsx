import type { FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import PatientFormField from "./PatientFormField"
import { patientFieldClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { PATIENT_PASSWORD_HINT, patientPasswordFields } from "../../constants/patientConstants/patientSettings.constants"
import { validatePatientPassword } from "../../services/helper/patientHelper/patientSettings.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  setPatientPasswordError,
  setPatientPasswordField,
  togglePatientShowPasswords,
} from "../../store/slice/patientSettings.slice"
import type { PatientPasswordFormProps } from "../../types/interface/patientInterface/PatientSettings.interface"

// CHANGED: new file, same as doctor PasswordForm but values come from Redux (no useState)
const PatientPasswordForm = ({ onSubmit }: PatientPasswordFormProps) => {
  const dispatch = useAppDispatch()
  const { passwordForm, passwordError, showPasswords, isPasswordSaving } = useAppSelector((state) => state.patientSettings)

  // check the rules here first, then the page calls the API
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const problem = validatePatientPassword(passwordForm)
    if (problem) {
      dispatch(setPatientPasswordError(problem))
      return
    }
    onSubmit(passwordForm)
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4" noValidate>
      {patientPasswordFields.map((field) => (
        <PatientFormField key={field.name} label={field.label} required>
          <input
            type={showPasswords ? "text" : "password"}
            name={field.name}
            value={passwordForm[field.name]}
            onChange={(e) => dispatch(setPatientPasswordField({ name: field.name, value: e.target.value }))}
            autoComplete={field.name === "currentPassword" ? "current-password" : "new-password"}
            className={patientFieldClass}
          />
        </PatientFormField>
      ))}

      <button
        type="button"
        onClick={() => dispatch(togglePatientShowPasswords())}
        className="flex w-fit items-center gap-2 text-sm font-semibold text-patient-primary"
      >
        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />} {showPasswords ? "Hide passwords" : "Show passwords"}
      </button>

      <p className="text-xs text-patient-muted">{PATIENT_PASSWORD_HINT}</p>
      {passwordError && <p className="text-sm font-semibold text-red-600">{passwordError}</p>}

      <button type="submit" disabled={isPasswordSaving} className={`${patientPrimaryButtonClass} w-fit disabled:opacity-60`}>
        {isPasswordSaving ? "Changing..." : "Change password"}
      </button>
    </form>
  )
}

export default PatientPasswordForm
