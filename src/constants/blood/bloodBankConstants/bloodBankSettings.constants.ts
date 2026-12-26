import type {
  BloodBankPasswordField,
  BloodBankPasswordValues,
} from "../../../types/type/blood/bloodBankType/BloodBankSettings.type"

// CHANGED: new names = backend body names
export const bloodBankPasswordFields: BloodBankPasswordField[] = [
  { name: "currentPassword", label: "Current password" },
  { name: "newPassword", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
]

// CHANGED: new names
export const initialBloodBankPasswordForm: BloodBankPasswordValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

// CHANGED: same rules as the backend password check
export const BLOOD_BANK_PASSWORD_HINT =
  "8 to 32 characters, with a capital letter, a small letter, a number and a special character. No spaces."
