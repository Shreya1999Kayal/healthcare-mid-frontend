import { donorProfileFields } from "../../../../constants/blood/donorConstants/donorProfile.constants"
import type { DonorProfileDetails, DonorProfileErrors } from "../../../../types/type/blood/donorType/DonorProfile.type"
import type { DonorAccount } from "../../../../types/type/blood/donorType/DonorVerification.type"
import { isValidDonorPhone } from "./donorVerification.helper"


// The profile starts from the details sent for verification
export const buildDonorProfile = (donor: DonorAccount): DonorProfileDetails => {
  const { details } = donor.verification

  return {
    fullName: details.fullName || donor.name,
    bloodGroup: details.bloodGroup || donor.bloodGroup,
    phone: details.phone,
    city: details.city || donor.city,
    bio: "",
    available: true,
  }
}

export const validateDonorProfile = (form: DonorProfileDetails): DonorProfileErrors => {
  const errors: DonorProfileErrors = {}

  for (const field of donorProfileFields) {
    if (field.required && !form[field.name].trim()) errors[field.name] = `${field.label} is required`
  }

  if (form.phone && !isValidDonorPhone(form.phone)) errors.phone = "Enter a valid phone number"

  return errors
}
