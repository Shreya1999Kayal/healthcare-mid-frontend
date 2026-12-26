import type {
  HospitalChangePasswordRequest,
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

export const hospitalPreferenceToggles: { name: HospitalPreferenceToggle; label: string; hint: string }[] = [
  { name: "onlineBooking", label: "Online booking", hint: "Patients can book from the Seva website." },
  { name: "autoConfirm", label: "Auto-confirm bookings", hint: "New bookings are confirmed without staff review." },
]

// CHANGED: slotMinutes and language removed
export const initialHospitalPreferences: HospitalPreferences = {
  maxAppointmentsPerDay: 200,
  onlineBooking: true,
  autoConfirm: false,
}
