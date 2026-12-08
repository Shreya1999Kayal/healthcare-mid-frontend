import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  HospitalChangePasswordRequest,
  HospitalPreferences,
  HospitalSettingsUpdateRequest,
} from "../../../types/type/hospitalType/HospitalSettings.type"

// CHANGED: same rules as passwordRule in the backend (same as patient)
// Returns the first problem, or "" when the form is fine
export const validateHospitalPassword = ({ currentPassword, newPassword, confirmPassword }: HospitalChangePasswordRequest) => {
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

export const validateHospitalPreferences = ({ maxAppointmentsPerDay }: HospitalPreferences) => {
  if (!Number.isInteger(maxAppointmentsPerDay) || maxAppointmentsPerDay < 1) {
    return "Max appointments per day must be a whole number above 0."
  }
  if (maxAppointmentsPerDay > 1000) return "Max appointments per day cannot be more than 1000."
  return ""
}

// CHANGED: GET / PUT response -> settings object
export const getHospitalSettingsFromResponse = (response: ApiResponse) => {
  const data = response.data as { settings: HospitalPreferences }
  return data.settings
}

// CHANGED: keep only the keys whose value is different from the saved one (backend refuses an empty body)
export const getChangedHospitalSettings = (form: HospitalPreferences, saved: HospitalPreferences): HospitalSettingsUpdateRequest => {
  const changed: HospitalSettingsUpdateRequest = {}
  if (form.slotMinutes !== saved.slotMinutes) changed.slotMinutes = form.slotMinutes
  if (form.maxAppointmentsPerDay !== saved.maxAppointmentsPerDay) changed.maxAppointmentsPerDay = form.maxAppointmentsPerDay
  if (form.onlineBooking !== saved.onlineBooking) changed.onlineBooking = form.onlineBooking
  if (form.autoConfirm !== saved.autoConfirm) changed.autoConfirm = form.autoConfirm
  if (form.language !== saved.language) changed.language = form.language
  return changed
}
