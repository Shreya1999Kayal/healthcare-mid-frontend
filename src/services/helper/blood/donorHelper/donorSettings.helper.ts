import type { DonorPasswordValues } from "../../../../types/type/blood/donorType/DonorSettings.type"

export const validateDonorPassword = ({ currentPassword, newPassword, confirmPassword }: DonorPasswordValues) => {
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
