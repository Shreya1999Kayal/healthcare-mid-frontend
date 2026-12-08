import type {
  HospitalChangePasswordRequest,
  HospitalLanguage,
  HospitalPreferences,
  HospitalPreferenceToggle,
} from "../../types/type/hospitalType/HospitalSettings.type"

// CHANGED: same names as the backend body
export const initialHospitalPasswordForm: HospitalChangePasswordRequest = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

export const hospitalPasswordFields: { name: keyof HospitalChangePasswordRequest; label: string }[] = [
  { name: "currentPassword", label: "Current password" },
  { name: "newPassword", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
]

// CHANGED: same rules as the backend password check
export const HOSPITAL_PASSWORD_HINT =
  "8 to 32 characters, with a capital letter, a small letter, a number and a special character. No spaces."

// must match APP_LANGUAGES in the backend constants
export const hospitalLanguageOptions: HospitalLanguage[] = ["English", "Bengali", "Hindi"]

// CHANGED: numbers, must match HOSPITAL_SLOT_MINUTES in the backend constants
export const hospitalSlotOptions = [10, 15, 20, 30]

export const hospitalPreferenceToggles: { name: HospitalPreferenceToggle; label: string; hint: string }[] = [
  { name: "onlineBooking", label: "Online booking", hint: "Patients can book from the Seva website." },
  { name: "autoConfirm", label: "Auto-confirm bookings", hint: "New bookings are confirmed without staff review." },
]

// CHANGED: same as the backend model defaults; only the starting value in Redux now
export const initialHospitalPreferences: HospitalPreferences = {
  slotMinutes: 15,
  maxAppointmentsPerDay: 200,
  onlineBooking: true,
  autoConfirm: false,
  language: "English",
}
