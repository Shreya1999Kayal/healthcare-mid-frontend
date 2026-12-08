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

export type HospitalLanguage = "English" | "Bengali" | "Hindi"

// CHANGED: numbers now (the API saves numbers), no longer text
export type HospitalPreferences = {
  slotMinutes: number
  maxAppointmentsPerDay: number
  onlineBooking: boolean
  autoConfirm: boolean
  language: HospitalLanguage
}

// PUT /hospital/settings body: only what changed
export type HospitalSettingsUpdateRequest = Partial<HospitalPreferences>

export type HospitalPreferenceToggle = "onlineBooking" | "autoConfirm"
