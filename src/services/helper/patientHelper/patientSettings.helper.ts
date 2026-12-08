import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  PatientChangePasswordRequest,
  PatientSettings,
  PatientSettingsUpdateRequest,
} from "../../../types/type/patientType/PatientSettings.type"

// CHANGED: new file

// Same rules as passwordRule in the backend authValidator
// Returns the first problem, or "" when the form is fine
export const validatePatientPassword = ({ currentPassword, newPassword, confirmPassword }: PatientChangePasswordRequest) => {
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

// GET / PUT response -> settings object
export const getPatientSettingsFromResponse = (response: ApiResponse) => {
  const data = response.data as { settings: PatientSettings }
  return data.settings
}

// keep only the keys whose value is different from the saved one (backend refuses an empty body)
export const getChangedPatientSettings = (form: PatientSettings, saved: PatientSettings): PatientSettingsUpdateRequest => {
  const changed: PatientSettingsUpdateRequest = {}
  if (form.language !== saved.language) changed.language = form.language
  if (form.shareRecordsWithDoctor !== saved.shareRecordsWithDoctor) changed.shareRecordsWithDoctor = form.shareRecordsWithDoctor
  return changed
}
