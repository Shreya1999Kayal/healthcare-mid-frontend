import {
  APPLICATION_FILES_MAX_SIZE, // CHANGED
  APPLICATION_SECTION,
  applicationDocuments,
  emptyApplicationForm, // CHANGED: empty form when nothing is sent yet
  personalFields,
  professionalFields,
} from "../../../constants/doctorConstants/doctorApplication.constants"
import { formatIsoDate } from "./doctorDashboard.helper" // CHANGED: ISO date -> "30 Nov 2026"
import type { ApiResponse } from "../../../types/interface/auth.interface" // CHANGED
import type {
  ApiApplicationFile, // CHANGED
  ApiDoctorApplication, // CHANGED
  ApplicationDocuments,
  ApplicationFormErrors,
  ApplicationFormValues,
  ApplicationStatus,
  DoctorApplication, // CHANGED
} from "../../../types/type/doctorType/DoctorApplication.type"

const currentYear = new Date().getFullYear() // CHANGED: real year, so 2027 works from January

export const isApproved = (status: ApplicationStatus) => status === "approved"

// Before approval every section except Application is locked
export const isSectionLocked = (section: string, status: ApplicationStatus) =>
  !isApproved(status) && section !== APPLICATION_SECTION

// The form can be filled before sending it, or again after a rejection
export const canEditApplication = (status: ApplicationStatus) => status === "not-submitted" || status === "rejected"

export const validateApplication = (form: ApplicationFormValues, documents: ApplicationDocuments): ApplicationFormErrors => {
  const errors: ApplicationFormErrors = {}

  for (const field of [...professionalFields, ...personalFields]) {
    if (field.required && !form[field.name].trim()) errors[field.name] = `${field.label} is required`
  }

  for (const document of applicationDocuments) {
    if (document.required && !documents[document.key].fileName) errors[document.key] = `Upload your ${document.title.toLowerCase()}`
  }

  // CHANGED: total of the newly picked files (already saved files are not sent again)
  const pickedDocuments = applicationDocuments.filter(({ key }) => documents[key].file)
  const totalSize = pickedDocuments.reduce((sum, { key }) => sum + (documents[key].file?.size ?? 0), 0)
  if (totalSize > APPLICATION_FILES_MAX_SIZE) {
    pickedDocuments.forEach(({ key }) => {
      errors[key] = "All files together must be 4 MB or less"
    })
  }

  const passoutYear = Number(form.passoutYear)
  if (form.passoutYear && (Number.isNaN(passoutYear) || passoutYear < 1960 || passoutYear > currentYear)) {
    errors.passoutYear = `Enter a year between 1960 and ${currentYear}`
  }

  const experience = Number(form.experience)
  if (form.experience) {
    if (experience < 0) errors.experience = "Experience can't be negative"
    else if (passoutYear && experience > currentYear - passoutYear) errors.experience = "Experience can't be more than the years since you passed out"
  }

  if (form.phone && !/^\d{10}$/.test(form.phone.replace(/\s/g, ""))) errors.phone = "Enter a 10-digit phone number" 

  return errors
}

// CHANGED: "2026-11-30T12:20:00.000Z" -> "30 Nov 2026", empty -> ""
const toDisplayDate = (value?: string | null) => (value ? formatIsoDate(value.slice(0, 10)) : "")

// CHANGED: one backend file -> the shape the form uses (url opens the PDF)
const toApplicationFile = (file?: ApiApplicationFile) => ({
  fileName: file?.fileName ?? "",
  uploadedOn: toDisplayDate(file?.uploadedOn),
  url: file?.url ?? "",
})

// CHANGED: backend application -> DoctorApplication used by every component
export const fromApiApplication = (data: ApiDoctorApplication): DoctorApplication => ({
  status: data.status,
  submittedOn: toDisplayDate(data.submittedOn),
  reviewedOn: toDisplayDate(data.reviewedOn),
  adminRemarks: data.adminRemarks ?? "",
  // not-submitted has no details -> empty form; numbers back to text for the inputs
  details: data.details
    ? {
        ...data.details,
        currentHospital: data.details.currentHospital ?? "",
        passoutYear: String(data.details.passoutYear),
        experience: String(data.details.experience),
      }
    : emptyApplicationForm,
  documents: {
    registrationCertificate: toApplicationFile(data.documents?.registrationCertificate),
    identityProof: toApplicationFile(data.documents?.identityProof),
    experienceCertificate: toApplicationFile(data.documents?.experienceCertificate),
  },
})

// CHANGED: reads data.verification from any doctor application API reply
export const getApplicationFromResponse = (response: ApiResponse) => {
  const data = response.data as { verification: ApiDoctorApplication }
  return fromApiApplication(data.verification)
}

// CHANGED: text fields + picked PDFs -> multipart body (field names = backend multer names)
export const toApplicationFormData = (form: ApplicationFormValues, documents: ApplicationDocuments) => {
  const formData = new FormData()
  const payload = { ...form, phone: form.phone.replace(/\s/g, "") } // backend wants exactly 10 digits

  Object.entries(payload).forEach(([key, value]) => formData.append(key, value))

  applicationDocuments.forEach(({ key }) => {
    const file = documents[key].file
    if (file) formData.append(key, file) // only newly picked files are sent
  })

  return formData
}
