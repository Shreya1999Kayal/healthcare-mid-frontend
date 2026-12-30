// CHANGED: same shape as the backend Doctor.settings

export type AppLanguage = "English" | "Hindi" | "Bengali"

export type SlotDuration = 15 | 30 | 45 | 60

export type DoctorSettings = {
  emailNotifications: boolean
  smsNotifications: boolean
  appointmentReminders: boolean
  acceptNewPatients: boolean
  slotDuration: SlotDuration
  showPhone: boolean
  showEmail: boolean
  language: AppLanguage
}

// Section 3 on the page
// CHANGED: slotDuration and language removed, nothing used them
export type PracticeSettings = Pick<DoctorSettings, "acceptNewPatients"> // CHANGED: showPhone and showEmail removed

// Only the keys whose value is true/false (used for the switch lists)
export type BooleanSettingKey = {
  [K in keyof DoctorSettings]: DoctorSettings[K] extends boolean ? K : never
}[keyof DoctorSettings]

// PUT /doctor/settings body: only what changed
export type SettingsUpdateRequest = Partial<DoctorSettings>

// PUT /doctor/settings/password body (same names as the backend)
export type ChangePasswordRequest = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export type SettingSwitch = {
  key: BooleanSettingKey
  label: string
  hint: string
}
