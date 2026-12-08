import type { ReactNode } from "react"
import type { ChangePasswordRequest, DoctorSettings, SettingsUpdateRequest } from "../../type/doctorType/DoctorSettings.type"

export interface SettingsSectionProps {
  title: string
  description: string
  children: ReactNode
}

// CHANGED: practice form gets the saved settings and sends back only the changed fields
export interface PracticeSettingsFormProps {
  settings: DoctorSettings
  isSaving: boolean
  onSave: (changed: SettingsUpdateRequest) => void
}

// CHANGED: password form calls the API through the page
export interface PasswordFormProps {
  isSaving: boolean
  onSubmit: (values: ChangePasswordRequest) => void
}
