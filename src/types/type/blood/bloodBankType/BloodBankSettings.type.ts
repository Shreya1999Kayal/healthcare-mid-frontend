// CHANGED: same names as the backend body (was current / next / confirm)
export type BloodBankPasswordValues = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export type BloodBankPasswordField = {
  name: keyof BloodBankPasswordValues
  label: string
}

// CHANGED: one typed field -> Redux (no useState in the form)
export type BloodBankPasswordFieldPayload = {
  name: keyof BloodBankPasswordValues
  value: string
}

// CHANGED: removed BloodBankNotificationPreferences and BloodBankPreferenceOption (only the Notifications card used them)
