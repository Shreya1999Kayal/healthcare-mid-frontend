// CHANGED: new file, same shape as the backend Patient.settings

export type PatientLanguage = "English" | "Hindi" | "Bengali"

export type PatientSettings = {
  language: PatientLanguage
  shareRecordsWithDoctor: boolean
}

// PUT /patient/settings body: only what changed
export type PatientSettingsUpdateRequest = Partial<PatientSettings>

// PUT /patient/settings/password body (same names as the backend)
export type PatientChangePasswordRequest = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export type PatientPasswordFieldPayload = {
  name: keyof PatientChangePasswordRequest
  value: string
}

export type PatientSettingSwitch = {
  key: "shareRecordsWithDoctor"
  label: string
  hint: string
}
