import { HOSPITAL_BANK_TYPE } from "../../../../constants/blood/bloodBankConstants/bloodBankVerification.constants"
import { campProfileFields } from "../../../../constants/blood/campConstants/campProfile.constants"
import { isValidEmail, isValidPhone } from "../bloodBankHelper/bloodBankVerification.helper"
import type { CampProfile, CampProfileDetails, CampProfileErrors } from "../../../../types/type/blood/campType/CampProfile.type"

// CHANGED: API profile -> form values (drops partnerBank object and photoUrl)
export const toCampProfileForm = (profile: CampProfile): CampProfileDetails => ({
  bankName: profile.bankName,
  bankType: profile.bankType,
  linkedHospital: profile.linkedHospital,
  medicalOfficer: profile.medicalOfficer,
  officerRegNo: profile.officerRegNo,
  phone: profile.phone,
  email: profile.email,
  city: profile.city,
  address: profile.address,
  about: profile.about,
  partnerBankId: profile.partnerBankId,
})

export const validateCampProfile = (form: CampProfileDetails): CampProfileErrors => {
  const errors: CampProfileErrors = {}

  for (const field of campProfileFields) {
    if (field.required && !form[field.name].trim()) errors[field.name] = `${field.label} is required`
  }

  if (form.bankType === HOSPITAL_BANK_TYPE && !form.linkedHospital) {
    errors.linkedHospital = "Choose the hospital this camp belongs to"
  }

  if (form.email && !isValidEmail(form.email)) errors.email = "Enter a valid email"
  if (form.phone && !isValidPhone(form.phone)) errors.phone = "Enter a 10-digit phone number"

  return errors
}
