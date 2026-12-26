import { ADMIN_ALL_ROLES, ADMIN_REJECT_MIN_LENGTH } from "../../../constants/adminConstants/adminVerification.constants"
import type {
  AdminApplicantRole,
  AdminApplication,
  AdminVerificationStatus,
} from "../../../types/type/adminType/AdminVerification.type"
// CHANGED: doctor labels too
import {
  adminBloodBankDetailLabels, // CHANGED
  adminBloodBankDocumentTitles, // CHANGED
  adminDoctorDetailLabels,
  adminDoctorDocumentTitles,
  adminDonorDetailLabels,
  adminDonorDocumentTitles,
  adminHospitalDetailLabels,
  adminHospitalDocumentTitles,
} from "../../../constants/adminConstants/adminVerification.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { ApiAdminApplication } from "../../../types/type/adminType/AdminVerification.type"

// Applications of these roles with this status
export const countApplications = (
  applications: AdminApplication[],
  roles: AdminApplicantRole[],
  status: AdminVerificationStatus,
) => applications.filter((application) => roles.includes(application.role) && application.status === status).length

// Badge number for one sidebar link (links without roles get no badge)
export const countPendingForLink = (applications: AdminApplication[], roles?: AdminApplicantRole[]) =>
  roles ? countApplications(applications, roles, "pending") : 0

// Page roles + tab + search (name, city or account id) + role filter
export const filterApplications = (
  applications: AdminApplication[],
  roles: AdminApplicantRole[],
  tab: AdminVerificationStatus,
  search: string,
  role: string,
) => {
  const text = search.trim().toLowerCase()

  return applications.filter((application) => {
    const matchesPage = roles.includes(application.role)
    const matchesTab = application.status === tab
    const matchesRole = role === ADMIN_ALL_ROLES || application.role === role
    const matchesSearch =
      !text ||
      application.name.toLowerCase().includes(text) ||
      application.city.toLowerCase().includes(text) ||
      application.applicantId.toLowerCase().includes(text)

    return matchesPage && matchesTab && matchesRole && matchesSearch
  })
}

// Newest first ("yyyy-mm-dd" strings can be compared directly)
export const sortApplications = (applications: AdminApplication[]) =>
  [...applications].sort((a, b) => b.submittedOn.localeCompare(a.submittedOn))

// Empty string = no error
export const validateRejectReason = (reason: string) => {
  const text = reason.trim()
  if (!text) return "Write the reason for rejecting"
  if (text.length < ADMIN_REJECT_MIN_LENGTH) return `Write at least ${ADMIN_REJECT_MIN_LENGTH} characters`
  return ""
}

// CHANGED: "2026-11-30T10:00:00.000Z" -> "2026-11-30", empty -> ""
export const toIsoDay = (value?: string | null) => (value ? value.slice(0, 10) : "")

// CHANGED: labels picked by role (doctor, blood bank / camp, or hospital)
const getDetailLabels = (role: string) => {
  if (role === "doctor") return adminDoctorDetailLabels
  if (role === "donor") return adminDonorDetailLabels
  if (role === "bloodBank" || role === "camp") return adminBloodBankDetailLabels
  return adminHospitalDetailLabels
}

const getDocumentTitles = (role: string) => {
  if (role === "doctor") return adminDoctorDocumentTitles
  if (role === "donor") return adminDonorDocumentTitles
  if (role === "bloodBank" || role === "camp") return adminBloodBankDocumentTitles
  return adminHospitalDocumentTitles
}

// CHANGED: backend application -> AdminApplication; labels picked by role
export const fromApiApplication = (data: ApiAdminApplication): AdminApplication => {
  const detailLabels = getDetailLabels(data.role) // CHANGED
  const documentTitles = getDocumentTitles(data.role) // CHANGED

  return {
    id: data.id,
    applicantId: data.applicantId,
    name: data.name,
    city: data.city,
    role: data.role,
    status: data.status,
    submittedOn: toIsoDay(data.submittedOn),
    reviewedOn: toIsoDay(data.reviewedOn),
    adminRemarks: data.adminRemarks ?? "",
    details: Object.keys(detailLabels).map((key) => ({
      label: detailLabels[key],
      value: String(data.details[key] ?? ""),
    })),
    documents: Object.keys(documentTitles).map((key) => ({
      title: documentTitles[key],
      fileName: data.documents[key]?.fileName ?? "",
      url: data.documents[key]?.url ?? "",
    })),
  }
}

// CHANGED: reads data.applications from the list reply
export const getApplicationsFromResponse = (response: ApiResponse) => {
  const data = response.data as { applications: ApiAdminApplication[] }
  return data.applications.map(fromApiApplication)
}
