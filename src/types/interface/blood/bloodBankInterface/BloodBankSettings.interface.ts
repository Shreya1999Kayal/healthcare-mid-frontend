import type { ReactNode } from "react"
import type { BloodBankPasswordValues } from "../../../type/blood/bloodBankType/BloodBankSettings.type" // CHANGED

// CHANGED: Redux state for the change password form (replaces useState in BloodBankPasswordForm)
export interface BloodBankSettingsState {
  passwordForm: BloodBankPasswordValues
  passwordError: string // rule error, checked before the API call
  showPasswords: boolean
  isPasswordSaving: boolean
  settingsError: string | null // error message from the API
}

export interface BloodBankSettingsSectionProps {
  title: string
  description: string
  children: ReactNode
}

export interface BloodBankSwitchProps {
  checked: boolean
  label: string
  onChange: () => void
}

// CHANGED: page calls the API, then logs out (same as HospitalPasswordFormProps)
export interface BloodBankPasswordFormProps {
  onSubmit: (values: BloodBankPasswordValues) => void
}

export interface LowStockLimitFormProps {
  limit: number
  onSave: (limit: number) => void
}
