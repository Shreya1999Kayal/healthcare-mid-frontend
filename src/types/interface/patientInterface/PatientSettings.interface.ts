import type { ReactNode } from "react"
import type { PatientChangePasswordRequest, PatientSettings } from "../../type/patientType/PatientSettings.type"

// CHANGED: new file

export interface PatientSettingsState {
  settings: PatientSettings | null // saved values from the API
  isSettingsLoading: boolean
  isSettingsSaving: boolean
  isPasswordSaving: boolean
  settingsError: string | null
  settingsMessage: string
  passwordForm: PatientChangePasswordRequest // CHANGED: form values in Redux, no useState
  passwordError: string
  showPasswords: boolean
  preferencesForm: PatientSettings
}

export interface PatientSettingsSectionProps {
  title: string
  description: string
  children: ReactNode
}

// page does the logout + navigate after success
export interface PatientPasswordFormProps {
  onSubmit: (values: PatientChangePasswordRequest) => void
}
