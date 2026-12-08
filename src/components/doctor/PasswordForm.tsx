import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import DoctorFormField from "./DoctorFormField"
import { doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { PASSWORD_HINT, initialPasswordForm, passwordFields } from "../../constants/doctorConstants/doctorSettings.constants"
import { validatePassword } from "../../services/helper/doctorHelper/doctorSettings.helper"
import type { PasswordFormProps } from "../../types/interface/doctorInterface/DoctorSettings.interface"
import type { ChangePasswordRequest } from "../../types/type/doctorType/DoctorSettings.type"

const PasswordForm = ({ isSaving, onSubmit }: PasswordFormProps) => {
  const [form, setForm] = useState<ChangePasswordRequest>(initialPasswordForm)
  const [showPasswords, setShowPasswords] = useState(false)
  const [error, setError] = useState("")

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError("")
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  // CHANGED: check the rules here first, then the page calls the API
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const problem = validatePassword(form)
    setError(problem)
    if (problem) return
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-4">
      {passwordFields.map((field) => (
        <DoctorFormField key={field.name} label={field.label} required>
          <input
            type={showPasswords ? "text" : "password"}
            name={field.name}
            value={form[field.name]}
            onChange={handleChange}
            autoComplete={field.name === "currentPassword" ? "current-password" : "new-password"}
            className={`${doctorFieldClass} w-full`}
          />
        </DoctorFormField>
      ))}

      <button
        type="button"
        onClick={() => setShowPasswords((prev) => !prev)}
        className="flex w-fit items-center gap-2 text-sm font-semibold text-doctor-primary-dark"
      >
        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />} {showPasswords ? "Hide passwords" : "Show passwords"}
      </button>

      <p className="text-xs text-doctor-muted">{PASSWORD_HINT}</p>
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={isSaving}
        className="w-fit rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? "Changing..." : "Change password"}
      </button>
    </form>
  )
}

export default PasswordForm
