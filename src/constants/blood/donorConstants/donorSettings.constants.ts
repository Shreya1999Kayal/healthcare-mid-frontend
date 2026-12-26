import type { DonorPasswordValues } from "../../../types/type/blood/donorType/DonorSettings.type"

export const initialDonorPasswordForm: DonorPasswordValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

export const donorPasswordFields: { name: keyof DonorPasswordValues; label: string }[] = [
  { name: "currentPassword", label: "Current password" },
  { name: "newPassword", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
]

export const DONOR_PASSWORD_HINT = "8 to 32 characters, with a capital letter, a small letter, a number and a special character. No spaces."
