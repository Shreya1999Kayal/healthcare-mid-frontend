import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { ChangePasswordRequest, DoctorSettings, SettingsUpdateRequest } from "../../../types/type/doctorType/DoctorSettings.type"

// CHANGED: same rules as passwordRule in the backend authValidator
// Returns the first problem, or "" when the form is fine
export const validatePassword = ({ currentPassword, newPassword, confirmPassword }: ChangePasswordRequest) => {
  if (!currentPassword) return "Current password is required."
  if (!newPassword) return "New password is required."
  if (newPassword.length < 8 || newPassword.length > 32) return "Password must be 8 to 32 characters."
  if (!/[0-9]/.test(newPassword)) return "Password must contain at least one digit."
  if (!/[A-Z]/.test(newPassword)) return "Password must contain at least one capital letter."
  if (!/[a-z]/.test(newPassword)) return "Password must contain at least one small letter."
  if (!/[^A-Za-z0-9\s]/.test(newPassword)) return "Password must contain at least one special character."
  if (/\s/.test(newPassword)) return "Password cannot contain spaces."
  if (newPassword === currentPassword) return "New password must be different from the current password."
  if (newPassword !== confirmPassword) return "Passwords do not match."
  return ""
}

// CHANGED: GET / PUT response -> settings object
export const getSettingsFromResponse = (response: ApiResponse) => {
  const data = response.data as { settings: DoctorSettings }
  return data.settings
}

// CHANGED: keep only the keys whose value is different from the saved one
// (backend refuses an empty body)
export const getChangedSettings = (form: SettingsUpdateRequest, saved: DoctorSettings): SettingsUpdateRequest => {
  const changed: SettingsUpdateRequest = {}
  const keys = Object.keys(form) as (keyof DoctorSettings)[]

  keys.forEach((key) => {
    if (form[key] !== saved[key]) {
      Object.assign(changed, { [key]: form[key] })
    }
  })

  return changed
}
