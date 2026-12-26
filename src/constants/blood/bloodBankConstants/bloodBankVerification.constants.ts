import type {
  BloodBankDocumentConfig,
  BloodBankDocuments,
  BloodBankField,
  BloodBankFieldName,
  BloodBankVerificationValues,
  VerificationStatus,
  VerificationStatusStyle,
} from "../../../types/type/blood/bloodBankType/BloodBankVerification.type"

// The only sidebar section that opens before the admin approves
export const VERIFICATION_SECTION = "verification"

export const BLOOD_BANK_LOCKED_MESSAGE =
  "Wait for the admin to verify and approve your account. Other sections open after approval."

// CHANGED: success text after submit (was written inside the page)
export const BLOOD_BANK_VERIFICATION_SENT_MESSAGE =
  "Details sent. The admin will verify your account. Other sections open after approval."

export const verificationStatusStyles: Record<VerificationStatus, VerificationStatusStyle> = {
  "not-submitted": {
    label: "Not submitted",
    className: "bg-slate-100 text-slate-600",
    description: "Fill in your details and upload the documents to send for verification.",
  },
  pending: {
    label: "Under review",
    className: "bg-amber-50 text-amber-700",
    description: "The admin is checking your details. This usually takes 2 to 3 working days.",
  },
  approved: {
    label: "Verified",
    className: "bg-emerald-50 text-emerald-700",
    description: "Your account is verified. All sections of the dashboard are open.",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-600",
    description: "Your verification was not approved. Read the reason, fix the details and resubmit.",
  },
}

export const HOSPITAL_BANK_TYPE = "Hospital blood bank"
export const bankTypeOptions = [HOSPITAL_BANK_TYPE, "Independent organisation"]

// CHANGED: mock linkedHospitalOptions removed - real hospitals come from the API (see withHospitalOptions)

export const bankFields: BloodBankField<BloodBankFieldName>[] = [
  { name: "bankName", label: "Blood bank name", required: true, placeholder: "e.g. Red Drop Blood Bank" },
  { name: "licenceNo", label: "Blood bank licence number", required: true, placeholder: "e.g. WB-BB-2014-0021" },
  { name: "bankType", label: "Blood bank type", required: true, options: bankTypeOptions },
  { name: "linkedHospital", label: "Linked hospital (hospital blood bank only)" },
  { name: "establishedYear", label: "Established year", required: true, type: "number", placeholder: "e.g. 2012" },
  { name: "medicalOfficer", label: "Medical officer in charge", required: true, placeholder: "Dr. full name" },
  { name: "officerRegNo", label: "Medical officer registration no.", required: true, placeholder: "e.g. WBMC 45821" },
]

export const bankContactFields: BloodBankField<BloodBankFieldName>[] = [
  { name: "email", label: "Email", required: true, type: "email", placeholder: "info@bloodbank.in" },
  { name: "phone", label: "Phone", required: true, type: "tel", placeholder: "+91 33 4000 0000" },
  { name: "city", label: "City", required: true },
  { name: "pincode", label: "Pincode", required: true, placeholder: "700016" },
  { name: "address", label: "Full address", required: true, type: "textarea", fullWidth: true },
]

export const bloodBankDocuments: BloodBankDocumentConfig[] = [
  { key: "licence", title: "Blood bank licence", hint: "Licence from the State Drugs Control authority", required: true },
  { key: "registrationCertificate", title: "Registration certificate", hint: "Registration of the hospital or organisation", required: true },
  { key: "addressProof", title: "Address proof", hint: "Electricity bill or rent agreement of the blood bank", required: true },
  { key: "nbtcCertificate", title: "NBTC / SBTC certificate", hint: "Accreditation certificate, if you have one", required: false },
]

// CHANGED: camp labels. Same field names as bankFields, so form values and the backend stay the same
export const campFields: BloodBankField<BloodBankFieldName>[] = [
  { name: "bankName", label: "Blood Camp Name", required: true, placeholder: "e.g. Seva Blood Donation Camp" },
  { name: "licenceNo", label: "Camp License Number", required: true, placeholder: "e.g. WB-CAMP-2017-0045" },
  { name: "bankType", label: "Camp type", required: true, options: bankTypeOptions },
  { name: "linkedHospital", label: "Linked hospital (hospital camp only)" },
  { name: "establishedYear", label: "Established year", required: true, type: "number", placeholder: "e.g. 2012" },
  { name: "medicalOfficer", label: "Camp Organiser", required: true, placeholder: "Full name" },
  { name: "officerRegNo", label: "Camp Organiser Registration No", required: true, placeholder: "e.g. WBMC 45821" },
]

// CHANGED: camp documents. Only the licence title and hint are different
export const campDocuments: BloodBankDocumentConfig[] = [
  { key: "licence", title: "Camp License", hint: "Licence or permission to hold the blood donation camp", required: true },
  { key: "registrationCertificate", title: "Registration certificate", hint: "Registration of the organisation", required: true },
  { key: "addressProof", title: "Address proof", hint: "Address proof of the organisation", required: true },
  { key: "nbtcCertificate", title: "NBTC / SBTC certificate", hint: "Accreditation certificate, if you have one", required: false },
]

// CHANGED: heading text for each role
export const bankDetailsText = {
  heading: "Blood bank details",
  subtitle: "Write them as they appear on your blood bank licence.",
  pageSubtitle: "Send your blood bank details and documents so the admin can verify your account.",
}

export const campDetailsText = {
  heading: "Blood Organisation Camp Details",
  subtitle: "Write them as they appear on your camp licence.",
  pageSubtitle: "Send your camp details and documents so the admin can verify your account.",
}

export const emptyBloodBankVerification: BloodBankVerificationValues = {
  bankName: "", licenceNo: "", bankType: "", linkedHospital: "", establishedYear: "", medicalOfficer: "",
  officerRegNo: "", email: "", phone: "", city: "", pincode: "", address: "",
}

export const emptyBloodBankDocuments: BloodBankDocuments = {
  licence: { fileName: "", uploadedOn: "" },
  registrationCertificate: { fileName: "", uploadedOn: "" },
  addressProof: { fileName: "", uploadedOn: "" },
  nbtcCertificate: { fileName: "", uploadedOn: "" },
}

