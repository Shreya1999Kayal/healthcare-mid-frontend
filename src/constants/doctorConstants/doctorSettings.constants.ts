import type { AppLanguage, ChangePasswordRequest, SettingSwitch, SlotDuration } from "../../types/type/doctorType/DoctorSettings.type"

// CHANGED: same names as the backend body
export const initialPasswordForm: ChangePasswordRequest = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

export const passwordFields: { name: keyof ChangePasswordRequest; label: string }[] = [
  { name: "currentPassword", label: "Current password" },
  { name: "newPassword", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
]

export const PASSWORD_HINT =
  "8 to 32 characters, with a capital letter, a small letter, a number and a special character. No spaces."

// CHANGED: must match APP_LANGUAGES and SLOT_DURATIONS in the backend constants
export const languageOptions: AppLanguage[] = ["English", "Hindi", "Bengali"]

export const slotDurationOptions: SlotDuration[] = [15, 30, 45, 60]

// Section 3: Practice and privacy (switches only, the selects are in the form)
export const practiceSwitches: SettingSwitch[] = [
  { key: "acceptNewPatients", label: "Accept new patients", hint: "Turn off to stop new bookings." },
  { key: "showPhone", label: "Show phone on public profile", hint: "Patients can see your phone number." },
  { key: "showEmail", label: "Show email on public profile", hint: "Patients can see your email." },
]
