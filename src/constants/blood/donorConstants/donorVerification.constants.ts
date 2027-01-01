import type { DonorDocumentConfig, DonorDocuments, DonorField, DonorFieldName, DonorVerificationStatus, DonorVerificationStatusStyle, DonorVerificationValues } from "../../../types/type/blood/donorType/DonorVerification.type"
import { bloodGroups } from "../../public/bloods.constants"


// The only sidebar section that opens before the admin approves
export const DONOR_VERIFICATION_SECTION = "verification"

export const DONOR_LOCKED_MESSAGE = "Wait for the admin to verify and approve your account. Other sections open after approval."

export const donorStatusStyles: Record<DonorVerificationStatus, DonorVerificationStatusStyle> = {
  "not-submitted": {
    label: "Not submitted",
    className: "bg-slate-100 text-slate-600",
    description: "Fill in your details and upload the documents to send for verification.",
  },
  pending: {
    label: "Under review",
    className: "bg-amber-50 text-amber-700",
    description: "The admin is checking your details. This usually takes 1 to 2 working days.",
  },
  approved: {
    label: "Verified",
    className: "bg-emerald-50 text-emerald-700",
    description: "You are a verified donor. All sections of the dashboard are open.",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-600",
    description: "Your verification was not approved. Read the reason, fix the details and resubmit.",
  },
}

export const genderOptions = ["Female", "Male", "Other"]

export const donorPersonalFields: DonorField<DonorFieldName>[] = [
  { name: "fullName", label: "Full name", required: true, placeholder: "As on your ID" },
  { name: "dateOfBirth", label: "Date of birth", required: true, type: "date" },
  { name: "gender", label: "Gender", required: true, options: genderOptions },
  { name: "bloodGroup", label: "Blood group", required: true, options: bloodGroups },
  { name: "weight", label: "Weight (kg)", required: true, type: "number", placeholder: "e.g. 62" },
]

export const donorContactFields: DonorField<DonorFieldName>[] = [
  { name: "phone", label: "Phone", required: true, type: "tel", placeholder: "9830000000" },
  { name: "email", label: "Email", required: true, type: "email", placeholder: "you@email.com" },
  { name: "city", label: "City / area", required: true },
  { name: "pincode", label: "Pincode", required: true, placeholder: "700091" },
  { name: "address", label: "Full address", required: true, type: "textarea", fullWidth: true },
]

export const donorDocuments: DonorDocumentConfig[] = [
  { key: "identityProof", title: "Identity proof", hint: "Aadhaar, PAN or voter ID", required: true },
  { key: "bloodGroupReport", title: "Blood group report", hint: "Lab report that shows your blood group", required: true },
  { key: "fitCertificate", title: "Fit certificate", hint: "Doctor's certificate that you are fit to donate blood", required: true }, // CHANGED: new
]

// CHANGED: new, same limit as DONOR_FILE_SIZE in the backend
export const DONOR_FILE_MAX_SIZE = 1400 * 1024
export const DONOR_FILE_SIZE_MESSAGE = "File must be 1.4 MB or smaller"

export const emptyDonorVerification: DonorVerificationValues = {
  fullName: "", dateOfBirth: "", gender: "", bloodGroup: "", weight: "", phone: "", email: "", city: "", pincode: "", address: "",
}

export const emptyDonorDocuments: DonorDocuments = {
  identityProof: { fileName: "", uploadedOn: "" },
  bloodGroupReport: { fileName: "", uploadedOn: "" },
  fitCertificate: { fileName: "", uploadedOn: "" }, // CHANGED: new
}
