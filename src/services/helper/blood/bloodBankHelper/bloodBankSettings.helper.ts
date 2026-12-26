import type { BloodBankPasswordValues } from "../../../../types/type/blood/bloodBankType/BloodBankSettings.type"

// CHANGED: same rules as the backend changePasswordSchema (was only "letters and numbers")
// Returns the first problem, or "" when the form is fine
export const validateBloodBankPassword = ({ currentPassword, newPassword, confirmPassword }: BloodBankPasswordValues) => {
  if (!currentPassword) return "Current password is required."
  if (!newPassword) return "New password is required."
  if (newPassword.length < 8 || newPassword.length > 32) return "Password must be 8 to 32 characters."
  if (!/[0-9]/.test(newPassword)) return "Password must contain at least one digit."
  if (!/[A-Z]/.test(newPassword)) return "Password must contain at least one capital letter."
  if (!/[a-z]/.test(newPassword)) return "Password must contain at least one small letter."
  if (!/[^A-Za-z0-9\s]/.test(newPassword)) return "Password must contain at least one special character."
  if (/\s/.test(newPassword)) return "Password cannot contain spaces."
  if (newPassword === currentPassword) return "New password must be different from the current password."
  if (newPassword !== confirmPassword) return "Passwords do not match."
  return ""
}

export const validateLowStockLimit = (value: string) =>
  /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 50 ? "" : "Enter a whole number from 1 to 50"
