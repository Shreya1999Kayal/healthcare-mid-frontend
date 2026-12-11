// CHANGED: removed BloodBankNotificationPreferences and BloodBankPreferenceOption from the import (types deleted)
import type {
  BloodBankPasswordField,
  BloodBankPasswordValues,
} from "../../../types/type/blood/bloodBankType/BloodBankSettings.type"

export const bloodBankPasswordFields: BloodBankPasswordField[] = [
  { name: "current", label: "Current password" },
  { name: "next", label: "New password" },
  { name: "confirm", label: "Confirm new password" },
]

export const initialBloodBankPasswordForm: BloodBankPasswordValues = { current: "", next: "", confirm: "" }

// CHANGED: removed bloodBankPreferenceOptions and initialBloodBankPreferences (only the Notifications card used them)
