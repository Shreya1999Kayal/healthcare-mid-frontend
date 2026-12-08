import type { DoctorSelf, StatusStyle } from "./DoctorDashboard.type"

// not-submitted: new doctor, form not sent yet
export type ApplicationStatus = "not-submitted" | "pending" | "approved" | "rejected"

export type ApplicationDocumentKey = "registrationCertificate" | "identityProof" | "experienceCertificate"

export type ApplicationStatusStyle = StatusStyle & {
  description: string
}

export type ApplicationFile = {
  fileName: string // empty when not uploaded
  uploadedOn: string
  url?: string // CHANGED: Cloudinary link from the backend
  file?: File // CHANGED: picked PDF, sent with the form (not saved yet)
}

export type ApplicationDocuments = Record<ApplicationDocumentKey, ApplicationFile>

// Everything is text in the form (same idea as ProfileFormValues)
export type ApplicationFormValues = {
  doctorCode: string // the "Doctor ID" field
  registrationNo: string
  medicalCouncil: string
  specialisation: string
  qualification: string
  medicalCollege: string
  passoutYear: string
  experience: string
  currentHospital: string
  phone: string
  gender: string
  dateOfBirth: string // yyyy-mm-dd from the date input
  bloodGroup: string
  idProofType: string
  address: string
}

export type ApplicationFieldName = keyof ApplicationFormValues

export type ApplicationFormErrors = Partial<Record<ApplicationFieldName | ApplicationDocumentKey, string>>

export type ApplicationField = {
  name: ApplicationFieldName
  label: string
  required?: boolean
  type?: "text" | "number" | "tel" | "date" | "textarea"
  options?: string[] // shows a select
  placeholder?: string
  fullWidth?: boolean
}

export type ApplicationDocumentConfig = {
  key: ApplicationDocumentKey
  title: string
  hint: string
  required: boolean
}

export type DoctorApplication = {
  status: ApplicationStatus
  submittedOn: string
  reviewedOn: string
  adminRemarks: string // reason from the admin, shown when rejected
  details: ApplicationFormValues
  documents: ApplicationDocuments
}

// CHANGED: the logged in doctor (built from the auth user + the application from the API)
export type DoctorAccount = DoctorSelf & {
  id: string
  application: DoctorApplication
}

// CHANGED: one file as the backend sends it
export type ApiApplicationFile = {
  fileName?: string
  url?: string
  uploadedOn?: string | null
}

// CHANGED: application as the backend sends it (numbers and ISO dates)
export type ApiDoctorApplication = {
  status: ApplicationStatus
  submittedOn?: string | null
  reviewedOn?: string | null
  adminRemarks?: string
  details?: Omit<ApplicationFormValues, "passoutYear" | "experience"> & {
    passoutYear: number
    experience: number
  }
  documents?: Partial<Record<ApplicationDocumentKey, ApiApplicationFile>>
}

// CHANGED: what the submit thunk needs
export type ApplicationSubmitRequest = {
  details: ApplicationFormValues
  documents: ApplicationDocuments
}
