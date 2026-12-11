import type { ReactNode } from "react"
// CHANGED: removed BloodBankNotificationPreferences import (type deleted)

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

// CHANGED: removed BloodBankNotificationPreferencesFormProps (component deleted)

export interface LowStockLimitFormProps {
  limit: number
  onSave: (limit: number) => void
}
