import {
  HOSPITAL_BANK_TYPE,
  VERIFICATION_SECTION,
  bankContactFields,
  bankFields,
  bloodBankDocuments,
  campFields,        // CHANGED
  campDocuments,     // CHANGED
  bankDetailsText,   // CHANGED
  campDetailsText,   // CHANGED
  emptyBloodBankVerification, // CHANGED
} from "../../../../constants/blood/bloodBankConstants/bloodBankVerification.constants"
import type { BloodBankRole } from "../../../../types/type/blood/bloodBankType/BloodBankDashboard.type" // CHANGED
import { formatIsoDate } from "./bloodBankDashboard.helper" // CHANGED
import type { ApiResponse } from "../../../../types/interface/auth.interface" // CHANGED
import type { ApiBloodBankFile, ApiBloodBankVerification, BloodBankField, BloodBankHospitalOption, BloodBankVerification } from "../../../../types/type/blood/bloodBankType/BloodBankVerification.type" // CHANGED
import type {
  BloodBankDocuments,
  BloodBankVerificationErrors,
  BloodBankVerificationValues,
  VerificationStatus,
} from "../../../../types/type/blood/bloodBankType/BloodBankVerification.type"

const currentYear = new Date().getFullYear() // CHANGED

export const isBloodBankApproved = (status: VerificationStatus) => status === "approved"

// Before approval every section except Verification and Notifications is locked
// CHANGED: Notifications stays open so "verification approved / rejected" can be read before approval
export const isBloodBankSectionLocked = (section: string, status: VerificationStatus) =>
  !isBloodBankApproved(status) && section !== VERIFICATION_SECTION && section !== "notifications"

// The form can be filled before sending it, or again after a rejection
export const canEditBloodBankVerification = (status: VerificationStatus) => status === "not-submitted" || status === "rejected"

export const isValidEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim())
export const isValidPhone = (value: string) => /^\d{10}$/.test(value.replace(/\s/g, ""))
// CHANGED: one place that picks camp or blood bank labels, so the form, summary and validation all match
export const getVerificationConfig = (role: BloodBankRole) => {
  if (role === "bloodCamp") {
    return { fields: campFields, documents: campDocuments, text: campDetailsText }
  }
  return { fields: bankFields, documents: bloodBankDocuments, text: bankDetailsText }
}

// CHANGED: puts the real hospitals in the "linkedHospital" select, other fields stay the same
// savedName = hospital already saved; kept in the list even if it is not on Seva now
export const withHospitalOptions = <T extends string>(
  field: BloodBankField<T>,
  hospitals: BloodBankHospitalOption[],
  savedName: string,
): BloodBankField<T> => {
  if (field.name !== "linkedHospital") return field

  const names = hospitals.map((hospital) => hospital.name)
  if (savedName) names.unshift(savedName)
  return { ...field, options: [...new Set(names)] } // Set = no name twice
}

export const validateBloodBankVerification = (
  form: BloodBankVerificationValues,
  documents: BloodBankDocuments,
  role: BloodBankRole, // CHANGED: so error messages use the camp labels
): BloodBankVerificationErrors => {
  const errors: BloodBankVerificationErrors = {}
  const config = getVerificationConfig(role) // CHANGED

  for (const field of [...config.fields, ...bankContactFields]) { // CHANGED: was bankFields
    if (field.required && !form[field.name].trim()) errors[field.name] = `${field.label} is required`
  }

  // A hospital blood bank must say which hospital it belongs to
  if (form.bankType === HOSPITAL_BANK_TYPE && !form.linkedHospital) {
    errors.linkedHospital = "Choose the hospital this blood bank belongs to"
  }

  for (const document of config.documents) { // CHANGED: was bloodBankDocuments
    if (document.required && !documents[document.key].fileName) errors[document.key] = `Upload the ${document.title.toLowerCase()}`
  }

  const year = Number(form.establishedYear)
  if (form.establishedYear && (Number.isNaN(year) || year < 1900 || year > currentYear)) {
    errors.establishedYear = `Enter a year between 1900 and ${currentYear}`
  }

  if (form.email && !isValidEmail(form.email)) errors.email = "Enter a valid email"
  if (form.phone && !isValidPhone(form.phone)) errors.phone = "Enter a 10-digit phone number"
  if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) errors.pincode = "Enter a 6-digit pincode"

  return errors
}

// CHANGED: "2026-11-30T12:20:00.000Z" -> "30 Nov 2026", empty -> ""
const toDisplayDate = (value?: string | null) => (value ? formatIsoDate(value.slice(0, 10)) : "")

// CHANGED: one backend file -> the shape the form uses (url opens the PDF)
const toBloodBankFile = (file?: ApiBloodBankFile) => ({
  fileName: file?.fileName ?? "",
  uploadedOn: toDisplayDate(file?.uploadedOn),
  url: file?.url ?? "",
})

// CHANGED: backend verification -> BloodBankVerification used by every component
export const fromApiBloodBankVerification = (data: ApiBloodBankVerification): BloodBankVerification => ({
  status: data.status,
  submittedOn: toDisplayDate(data.submittedOn),
  reviewedOn: toDisplayDate(data.reviewedOn),
  adminRemarks: data.adminRemarks ?? "",
  details: data.details
    ? { ...data.details, establishedYear: String(data.details.establishedYear) }
    : emptyBloodBankVerification,
  documents: {
    licence: toBloodBankFile(data.documents?.licence),
    registrationCertificate: toBloodBankFile(data.documents?.registrationCertificate),
    addressProof: toBloodBankFile(data.documents?.addressProof),
    nbtcCertificate: toBloodBankFile(data.documents?.nbtcCertificate),
  },
})

// CHANGED: reads data.verification from any verification API reply
export const getBloodBankVerificationFromResponse = (response: ApiResponse) => {
  const data = response.data as { verification: ApiBloodBankVerification }
  return fromApiBloodBankVerification(data.verification)
}

// CHANGED: text fields + picked PDFs -> multipart body (names = backend multer names)
export const toBloodBankFormData = (form: BloodBankVerificationValues, documents: BloodBankDocuments) => {
  const formData = new FormData()
  const payload = { ...form, phone: form.phone.replace(/\s/g, "") } // backend wants exactly 10 digits

  Object.entries(payload).forEach(([key, value]) => formData.append(key, value))

  bloodBankDocuments.forEach(({ key }) => {
    const file = documents[key].file
    if (file) formData.append(key, file) // only newly picked files are sent
  })

  return formData
}
