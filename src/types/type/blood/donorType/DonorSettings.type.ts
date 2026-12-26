export type DonorPasswordValues = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export type DonorPasswordFieldPayload = {
  name: keyof DonorPasswordValues
  value: string
}
