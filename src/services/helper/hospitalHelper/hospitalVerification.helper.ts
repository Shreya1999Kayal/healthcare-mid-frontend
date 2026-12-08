// CHANGED
import { emptyVerificationForm } from "../../../constants/hospitalConstants/hospitalVerification.constants"
import { formatIsoDate } from "./hospitalDashboard.helper"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  ApiHospitalVerification,
  ApiVerificationFile,
  HospitalVerification,
} from "../../../types/type/hospitalType/HospitalVerification.type"
import { HOSPITAL_TODAY } from "../../../constants/hospitalConstants/hospitalDashboard.constants"
import { VERIFICATION_SECTION, contactFields, hospitalFields, verificationDocuments } from "../../../constants/hospitalConstants/hospitalVerification.constants"
import type {
  VerificationDocuments,
  VerificationFormErrors,
  VerificationFormValues,
  VerificationStatus,
} from "../../../types/type/hospitalType/HospitalVerification.type"

const currentYear = Number(HOSPITAL_TODAY.slice(0, 4))

export const isHospitalApproved = (status: VerificationStatus) => status === "approved"

// Before approval every section except Verification is locked
export const isHospitalSectionLocked = (section: string, status: VerificationStatus) =>
  !isHospitalApproved(status) && section !== VERIFICATION_SECTION

// The form can be filled before sending it, or again after a rejection
export const canEditVerification = (status: VerificationStatus) => status === "not-submitted" || status === "rejected"

export const validateVerification = (form: VerificationFormValues, documents: VerificationDocuments): VerificationFormErrors => {
  const errors: VerificationFormErrors = {}

  for (const field of [...hospitalFields, ...contactFields]) {
    if (field.required && !form[field.name].trim()) errors[field.name] = `${field.label} is required`
  }

  for (const document of verificationDocuments) {
    if (document.required && !documents[document.key].fileName) errors[document.key] = `Upload the ${document.title.toLowerCase()}`
  }

  const year = Number(form.establishedYear)
  if (form.establishedYear && (year < 1800 || year > currentYear)) {
    errors.establishedYear = `Enter a year between 1800 and ${currentYear}`
  }

    // backend accepts whole numbers only (1.5 beds is not allowed)
  const beds = Number(form.totalBeds)
  if (form.totalBeds && !(Number.isInteger(beds) && beds > 0)) errors.totalBeds = "Total beds must be a whole number more than 0"

  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = "Enter a valid email"

for (const name of ["phone", "emergencyPhone"] as const) {
  if (form[name] && !/^\d{10}$/.test(form[name].replace(/\s/g, ""))) errors[name] = "Enter a 10-digit phone number"
}

  if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) errors.pincode = "Enter a 6-digit pincode"

    return errors

  
}

// CHANGED: "2026-11-30T12:20:00.000Z" -> "30 Nov 2026", empty -> ""
const toDisplayDate = (value?: string | null) => (value ? formatIsoDate(value.slice(0, 10)) : "")

// CHANGED: one backend file -> the shape the form uses (url opens the PDF)
const toVerificationFile = (file?: ApiVerificationFile) => ({
  fileName: file?.fileName ?? "",
  uploadedOn: toDisplayDate(file?.uploadedOn),
  url: file?.url ?? "",
})

// CHANGED: backend verification -> HospitalVerification used by every component
export const fromApiVerification = (data: ApiHospitalVerification): HospitalVerification => ({
  status: data.status,
  submittedOn: toDisplayDate(data.submittedOn),
  reviewedOn: toDisplayDate(data.reviewedOn),
  adminRemarks: data.adminRemarks ?? "",
  // not-submitted has no details -> empty form; numbers back to text for the inputs
  details: data.details
    ? { ...data.details, establishedYear: String(data.details.establishedYear), totalBeds: String(data.details.totalBeds) }
    : emptyVerificationForm,
  documents: {
    registrationCertificate: toVerificationFile(data.documents?.registrationCertificate),
    nabhCertificate: toVerificationFile(data.documents?.nabhCertificate),
    fireSafetyCertificate: toVerificationFile(data.documents?.fireSafetyCertificate),
  },
})

// CHANGED: reads data.verification from any verification API reply
export const getVerificationFromResponse = (response: ApiResponse) => {
  const data = response.data as { verification: ApiHospitalVerification }
  return fromApiVerification(data.verification)
}

// CHANGED: "98765 43210" -> "9876543210" (backend wants exactly 10 digits)
export const toVerificationPayload = (form: VerificationFormValues): VerificationFormValues => ({
  ...form,
  phone: form.phone.replace(/\s/g, ""),
  emergencyPhone: form.emergencyPhone.replace(/\s/g, ""),
})

// CHANGED: text fields + picked PDFs -> multipart body (field names = backend multer names)
export const toVerificationFormData = (form: VerificationFormValues, documents: VerificationDocuments) => {
  const formData = new FormData()
  const payload = toVerificationPayload(form)

  Object.entries(payload).forEach(([key, value]) => formData.append(key, value))

  verificationDocuments.forEach(({ key }) => {
    const file = documents[key].file
    if (file) formData.append(key, file) // only newly picked files are sent
  })

  return formData
}