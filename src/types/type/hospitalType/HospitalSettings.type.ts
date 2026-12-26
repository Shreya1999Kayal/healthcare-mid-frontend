// CHANGED: same shape as the backend Hospital.settings and change-password body

// CHANGED: same names as the backend body (was current / next / confirm)
export type HospitalChangePasswordRequest = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export type HospitalPasswordFieldPayload = {
  name: keyof HospitalChangePasswordRequest
  value: string
}

// CHANGED: slotMinutes and language removed (slot length is set by the doctor in Schedule)
export type HospitalPreferences = {
  maxAppointmentsPerDay: number
  onlineBooking: boolean
  autoConfirm: boolean
}

// PUT /hospital/settings body: only what changed
export type HospitalSettingsUpdateRequest = Partial<HospitalPreferences>

export type HospitalPreferenceToggle = "onlineBooking" | "autoConfirm"
