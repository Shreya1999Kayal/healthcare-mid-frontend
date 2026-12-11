export type BloodBankPasswordValues = {
  current: string
  next: string
  confirm: string
}

export type BloodBankPasswordField = {
  name: keyof BloodBankPasswordValues
  label: string
}

// CHANGED: removed BloodBankNotificationPreferences and BloodBankPreferenceOption (only the Notifications card used them)
