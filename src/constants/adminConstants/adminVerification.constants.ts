import type { AdminStatusStyle } from "../../types/type/adminType/AdminDashboard.type"
import type {
  AdminApplicantRole,
  AdminVerificationStatus,
} from "../../types/type/adminType/AdminVerification.type"

export const ADMIN_ALL_ROLES = "all"

export const ADMIN_REJECT_MIN_LENGTH = 10

export const adminVerificationTabs: { value: AdminVerificationStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

export const adminVerificationStatusStyles: Record<AdminVerificationStatus, AdminStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  approved: { label: "Approved", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
}

export const adminRoleLabels: Record<AdminApplicantRole, string> = {
  doctor: "Doctor",
  hospital: "Hospital",
  bloodBank: "Blood bank",
  camp: "Camp organiser",
  donor: "Donor",
}

// CHANGED: labels for the hospital details in the review modal (backend sends the field names)
export const adminHospitalDetailLabels: Record<string, string> = {
  registrationNo: "Registration no",
  hospitalType: "Hospital type",
  ownership: "Ownership",
  establishedYear: "Established",
  totalBeds: "Total beds",
  contactPerson: "Contact person",
  email: "Email",
  phone: "Phone",
  emergencyPhone: "Emergency phone",
  pincode: "Pincode",
  address: "Address",
}

// CHANGED: titles for the hospital documents in the review modal
export const adminHospitalDocumentTitles: Record<string, string> = {
  registrationCertificate: "Registration certificate",
  nabhCertificate: "NABH certificate",
  fireSafetyCertificate: "Fire safety certificate",
}

// CHANGED: labels for the doctor details in the review modal
export const adminDoctorDetailLabels: Record<string, string> = {
  email: "Email",
  doctorCode: "Doctor ID",
  registrationNo: "Registration no",
  medicalCouncil: "Medical council",
  specialisation: "Specialisation",
  qualification: "Qualification",
  medicalCollege: "Medical college",
  passoutYear: "Passout year",
  experience: "Experience (years)",
  currentHospital: "Current hospital",
  phone: "Phone",
  gender: "Gender",
  dateOfBirth: "Date of birth",
  bloodGroup: "Blood group",
  idProofType: "ID proof type",
  address: "Address",
}

// CHANGED: titles for the doctor documents in the review modal
export const adminDoctorDocumentTitles: Record<string, string> = {
  registrationCertificate: "Doctor certificate",
  identityProof: "Identity proof",
  experienceCertificate: "Experience certificate",
}
