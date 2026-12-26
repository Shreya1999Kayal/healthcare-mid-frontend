import type {
  ApplicationDocumentConfig,
  ApplicationDocuments,
  ApplicationField,
  ApplicationFormValues,
  ApplicationStatus,
  ApplicationStatusStyle,
} from "../../types/type/doctorType/DoctorApplication.type"

// The only sidebar section that opens before the admin approves
export const APPLICATION_SECTION = "application"

// CHANGED: all PDFs together, because Vercel rejects a request over 4.5 MB
export const APPLICATION_FILES_MAX_SIZE = 4 * 1024 * 1024

export const LOCKED_MESSAGE = "Wait for the admin to verify and approve your application. Other sections open after approval."

export const applicationStatusStyles: Record<ApplicationStatus, ApplicationStatusStyle> = {
  "not-submitted": {
    label: "Not submitted",
    className: "bg-slate-100 text-slate-600",
    description: "Fill in your details and upload your documents to send the application.",
  },
  pending: {
    label: "Under review",
    className: "bg-amber-50 text-amber-700",
    description: "The admin is checking your application. This usually takes 2 to 3 working days.",
  },
  approved: {
    label: "Verified",
    className: "bg-emerald-50 text-emerald-700",
    description: "Your application is approved. All sections of the dashboard are open.",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-600",
    description: "Your application was not approved. Read the reason, fix your details and resubmit.",
  },
}

export const specialisationOptions = [
  "General Medicine", "Gynaecology", "Neurology", "Cardiology", "Paediatrics", "Orthopaedics",
  "Dermatology", "ENT", "Ophthalmology", "Psychiatry", "Oncology", "Urology",
  "Gastroenterology", "Pulmonology", "Nephrology", "Endocrinology",
]

export const qualificationOptions = ["MBBS", "MBBS, MD", "MBBS, MS", "MBBS, DNB", "MBBS, DM", "MBBS, MCh", "BDS", "MDS", "BAMS", "BHMS"]

export const medicalCouncilOptions = [
  "National Medical Commission (NMC)", "West Bengal Medical Council", "Maharashtra Medical Council",
  "Delhi Medical Council", "Karnataka Medical Council", "Tamil Nadu Medical Council", "Other state council",
]

export const bloodGroupOptions = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
export const genderOptions = ["Male", "Female", "Other"]
export const idProofOptions = ["Aadhaar card", "PAN card", "Passport", "Voter ID", "Driving licence"]

export const professionalFields: ApplicationField[] = [
  { name: "doctorCode", label: "Doctor ID", required: true, placeholder: "e.g. SEVA-DOC-1042" },
  { name: "registrationNo", label: "Medical registration number", required: true, placeholder: "e.g. WBMC-2016-51190" },
  { name: "medicalCouncil", label: "Medical council", required: true, options: medicalCouncilOptions },
  { name: "specialisation", label: "Specialisation", required: true, options: specialisationOptions },
  { name: "qualification", label: "Qualification", required: true, options: qualificationOptions },
  { name: "medicalCollege", label: "Medical college name", required: true, placeholder: "e.g. Calcutta Medical College" },
  { name: "passoutYear", label: "Passout year", required: true, type: "number", placeholder: "e.g. 2015" },
  { name: "experience", label: "Experience (years)", required: true, type: "number" },
  { name: "currentHospital", label: "Current hospital / clinic", placeholder: "Leave empty if none" },
]

export const personalFields: ApplicationField[] = [
  { name: "phone", label: "Phone", required: true, type: "tel", placeholder: "9830000000" }, // CHANGED: backend takes exactly 10 digits
  { name: "gender", label: "Gender", required: true, options: genderOptions },
  { name: "dateOfBirth", label: "Date of birth", required: true, type: "date" },
  { name: "bloodGroup", label: "Blood group", required: true, options: bloodGroupOptions },
  { name: "idProofType", label: "Identity proof type", required: true, options: idProofOptions },
  { name: "address", label: "Address", required: true, type: "textarea", fullWidth: true },
]

export const applicationDocuments: ApplicationDocumentConfig[] = [
  { key: "registrationCertificate", title: "Doctor certificate", hint: "Medical registration certificate from NMC or your state council", required: true },
  { key: "identityProof", title: "Identity proof", hint: "Aadhaar card or the ID type you picked above", required: true },
  { key: "experienceCertificate", title: "Experience certificate", hint: "Letter from your last hospital, if any", required: false },
]

export const emptyApplicationForm: ApplicationFormValues = {
  doctorCode: "", registrationNo: "", medicalCouncil: "", specialisation: "", qualification: "",
  medicalCollege: "", passoutYear: "", experience: "", currentHospital: "", phone: "",
  gender: "", dateOfBirth: "", bloodGroup: "", idProofType: "", address: "",
}

export const emptyApplicationDocuments: ApplicationDocuments = {
  registrationCertificate: { fileName: "", uploadedOn: "" },
  identityProof: { fileName: "", uploadedOn: "" },
  experienceCertificate: { fileName: "", uploadedOn: "" },
}
