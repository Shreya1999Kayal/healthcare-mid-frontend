import type { ReactNode } from "react"
import type { HospitalChangePasswordRequest, HospitalPreferences } from "../../type/hospitalType/HospitalSettings.type"

// CHANGED: Redux state for Settings (replaces the useState in the page and forms)
export interface HospitalSettingsState {
  settings: HospitalPreferences | null // saved values from the API
  isSettingsLoading: boolean
  isSettingsSaving: boolean
  isPasswordSaving: boolean
  settingsError: string | null
  settingsMessage: string
  passwordForm: HospitalChangePasswordRequest
  passwordError: string
  showPasswords: boolean
  preferencesForm: HospitalPreferences
}

export interface HospitalSettingsSectionProps {
  title: string
  description: string
  children: ReactNode
}

export interface HospitalSwitchProps {
  checked: boolean
  label: string
  onChange: () => void
}

// CHANGED: page does the logout + navigate after success (HospitalPreferencesFormProps removed, form reads Redux)
export interface HospitalPasswordFormProps {
  onSubmit: (values: HospitalChangePasswordRequest) => void
}
