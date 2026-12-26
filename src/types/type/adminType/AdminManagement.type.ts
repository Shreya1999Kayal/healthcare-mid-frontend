import type { HospitalDoctorLinkStatus } from "../hospitalType/HospitalDoctor.type" // CHANGED
// CHANGED: hospital types reused by the admin hospital details page
import type { BranchSaveRequest, BranchStatusRequest } from "../hospitalType/HospitalBranch.type"
import type { DepartmentSaveRequest, DepartmentStatusRequest } from "../hospitalType/HospitalDepartment.type"
import type { WardOccupiedRequest, WardSaveRequest } from "../hospitalType/HospitalBed.type"
import type { AdminApplicantRole } from "./AdminVerification.type"
import type {
  AmbulanceDispatchRequest,
  AmbulanceSaveRequest,
  AmbulanceStatusRequest,
  AmbulanceType, // CHANGED: admin Beds and ambulances
} from "../hospitalType/HospitalAmbulance.type" // CHANGED

export type AdminFilterOption = {
  value: string
  label: string
}

// ---------- Users ----------
export type AdminUserRole = AdminApplicantRole | "patient"

export type AdminUserStatus = "active" | "blocked"

export type AdminUser = {
  id: string
  name: string
  email: string
  phone: string
  role: AdminUserRole
  city: string
  joinedOn: string // yyyy-mm-dd
  status: AdminUserStatus
}

// ---------- Approved accounts ----------
export type AdminProviderStatus = "active" | "suspended"

export type AdminDoctor = {
  id: string
  name: string
  specialisation: string
  qualification: string
  hospital: string
  city: string
  phone: string
  experience: number // years
  appointments: number
  rating: number // out of 5
  reviews: number
  approvedOn: string
  status: AdminProviderStatus
}

export type AdminHospital = {
  id: string
  userId: string // CHANGED: active / delete use this id
  name: string
  city: string
  phone: string
  hospitalType: string
  branches: string[]
  departments: string[]
  doctors: number
  totalBeds: number
  approvedOn: string
  isActive: boolean // CHANGED: was status ("active" | "suspended")
}

// CHANGED: hospital as the backend sends it (approvedOn is an ISO date)
export type ApiAdminHospital = Omit<AdminHospital, "approvedOn"> & {
  approvedOn: string | null
}

// CHANGED: tabs on the admin hospital details page (also the :tab in the URL)
export type AdminHospitalTab = "overview" | "branches" | "departments" | "doctors" | "beds" | "ambulances"

export type AdminHospitalDocument = {
  key: string
  title: string
  fileName: string // empty when not uploaded
  url: string
}

// CHANGED: what GET /admin/hospitals/:userId sends (Overview tab)
export type AdminHospitalDetails = {
  id: string
  userId: string
  name: string
  registrationNo: string
  hospitalType: string
  ownership: string
  establishedYear: number
  totalBeds: number
  contactPerson: string
  email: string
  phone: string
  emergencyPhone: string
  city: string
  pincode: string
  address: string
  accountEmail: string
  isActive: boolean
  submittedOn: string | null
  approvedOn: string | null
  documents: AdminHospitalDocument[]
}

// CHANGED: same thunk inputs as the hospital side + which hospital (userId)
export type AdminBranchSaveRequest = BranchSaveRequest & { userId: string }
export type AdminBranchStatusRequest = BranchStatusRequest & { userId: string }
export type AdminDepartmentSaveRequest = DepartmentSaveRequest & { userId: string }
export type AdminDepartmentStatusRequest = DepartmentStatusRequest & { userId: string }
export type AdminWardSaveRequest = WardSaveRequest & { userId: string }
export type AdminWardOccupiedRequest = WardOccupiedRequest & { userId: string }

// CHANGED: same as the hospital ambulance requests + userId
export type AdminAmbulanceSaveRequest = AmbulanceSaveRequest & { userId: string }
export type AdminAmbulanceDispatchRequest = AmbulanceDispatchRequest & { userId: string }
export type AdminAmbulanceStatusRequest = AmbulanceStatusRequest & { userId: string }

// CHANGED: delete one branch / department / ward of a hospital
export type AdminHospitalItemRequest = {
  userId: string
  id: string
}

// CHANGED: same as the category sample's pagination
export type AdminPagination = {
  totalItems: number
  totalPages: number
  page: number
  limit: number
}

export type AdminBloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-"

export type AdminBloodStock = Record<AdminBloodGroup, number> // units

export type AdminBloodBank = {
  id: string
  name: string
  city: string
  phone: string
  linkedHospital: string
  stock: AdminBloodStock
  status: AdminProviderStatus
}

export type AdminBloodBankTab = "banks" | "camps"

export type AdminCampStatus = "upcoming" | "completed" | "cancelled"

export type AdminCamp = {
  id: string
  title: string
  organiser: string
  bloodBank: string
  city: string
  date: string
  registered: number
  collected: number // units, only after the camp
  status: AdminCampStatus
}

export type AdminDonor = {
  id: string
  name: string
  bloodGroup: AdminBloodGroup
  city: string
  phone: string
  lastDonation: string // "" = never donated
  donations: number
  status: AdminProviderStatus
}

export type AdminDonorEligibility = {
  eligible: boolean
  nextDate: string // first day they can donate again ("" = never donated)
}

// ---------- Activity ----------
export type AdminAppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no-show" // CHANGED

export type AdminAppointment = {
  id: string
  patient: string
  doctor: string
  hospital: string
  date: string
  time: string // "10:30 AM"
  status: AdminAppointmentStatus
  cancelledBy: "patient" | "doctor" | "system" | "" // CHANGED: + system
}

// CHANGED: counts for the 4 cards
export type AdminAppointmentStats = Record<AdminAppointmentStatus, number>

// CHANGED: what the appointments list thunk sends
export type AdminAppointmentListParams = {
  page: number
  limit: number
  search: string
  doctorId: string
  hospitalId: string
  status: string
}

export type AdminBloodRequestStatus = "pending" | "accepted" | "delivered" | "rejected"

export type AdminBloodRequest = {
  id: string
  patient: string
  hospital: string
  bloodBank: string
  bloodGroup: AdminBloodGroup
  units: number
  requestedOn: string
  status: AdminBloodRequestStatus
  emergency: boolean
}

// CHANGED: real statuses from the backend EMERGENCY_STATUS (stable/closed removed)
export type AdminEmergencyStatus = "incoming" | "arrived" | "in-treatment" | "admitted" | "discharged" | "transferred"

// CHANGED: same fields as adminEmergencyController's reply
export type AdminEmergencyCase = {
  id: string
  patient: string
  age: number | null // CHANGED: can be unknown
  condition: string
  priority: string // CHANGED
  hospital: string
  city: string
  ambulance: string // "" = came on their own
  reportedAt: string // CHANGED: ISO date from the API, formatted in the page
  status: AdminEmergencyStatus
}

// CHANGED: summary cards
export type AdminEmergencyStats = {
  incoming: number
  arrived: number
  inTreatment: number
  admitted: number
}

// CHANGED: thunk input
export type AdminEmergencyListParams = {
  page: number
  limit: number
  search: string
  hospitalId: string
  status: string
}

// CHANGED: ICU status worked out by adminBedAmbulanceController
export type AdminIcuStatus = "ok" | "critical" | "none"

// CHANGED: same fields as adminBedAmbulanceController's reply (id = hospital id)
export type AdminHospitalCapacity = {
  id: string
  hospital: string
  city: string
  generalTotal: number
  generalFree: number
  icuTotal: number
  icuFree: number
  icuStatus: AdminIcuStatus
}

export type AdminAmbulanceStatus = "available" | "on-duty" | "maintenance"

// CHANGED: added hospitalId + driverPhone; ambulanceType is the raw value ("bls", "als" ...)
export type AdminAmbulance = {
  id: string
  vehicleNo: string
  hospitalId: string
  hospital: string
  driver: string
  driverPhone: string
  ambulanceType: AmbulanceType
  status: AdminAmbulanceStatus
}

// CHANGED: summary cards of the Beds and ambulances page
export type AdminBedAmbulanceSummary = {
  freeGeneral: number
  freeIcu: number
  ambulancesAvailable: number
  ambulancesTotal: number
}

// ---------- Feedback ----------
// New reviews wait for the admin; only approved ones are published
export type AdminReviewTarget = "doctor" | "hospital" | "bloodBank" | "camp" | "donor"

export type AdminFeedbackStatus = "pending" | "approved" | "rejected"

export type AdminFeedback = {
  id: string
  author: string
  target: AdminReviewTarget
  targetId: string // id of the doctor / hospital / bank / camp account
  targetName: string
  rating: number
  comment: string
  postedOn: string
  status: AdminFeedbackStatus
  reviewedOn: string // empty until reviewed
  adminRemarks: string // reason for rejecting, seen only by the admin
}

// CHANGED: card + tab counts from GET /admin/reviews
export type AdminFeedbackStats = {
  pending: number
  approved: number
  rejected: number
}

// CHANGED: list query
export type AdminFeedbackListParams = {
  status: AdminFeedbackStatus
  target: string // "all" | "doctor" | "hospital"
  search: string
}

// CHANGED: approve / reject body
export type AdminFeedbackModerateParams = {
  id: string
  status: "approved" | "rejected"
  adminNote: string
}

// CHANGED: one row of Doctor management (GET /admin/doctors)
export type AdminDoctorRow = {
  id: string
  userId: string // view / active / delete use this id
  name: string
  email: string
  doctorCode: string
  specialisation: string
  qualification: string
  experience: number
  chambers: number
  approvedOn: string | null
  isActive: boolean
}

// CHANGED: summary cards
export type AdminDoctorStats = {
  total: number
  active: number
  inactive: number
}

// CHANGED: what the list thunk sends
export type AdminDoctorListParams = {
  page: number
  limit: number
  search: string
  specialisation: string
  status: string
}

// CHANGED: tabs on the admin doctor details page (also the :tab in the URL)
export type AdminDoctorTab =
  | "overview"
  | "appointments"
  | "queue"
  | "consultations"
  | "patients"
  | "prescriptions"
  | "followUps"
  | "chambers"
  | "schedule"

// CHANGED: what GET /admin/doctors/:userId sends (Overview tab)
export type AdminDoctorDetails = {
  id: string
  userId: string
  name: string
  accountEmail: string
  isActive: boolean
  doctorCode: string
  registrationNo: string
  medicalCouncil: string
  specialisation: string
  subSpeciality: string
  qualification: string
  medicalCollege: string
  passoutYear: number
  experience: number
  currentHospital: string
  phone: string
  gender: string
  dateOfBirth: string
  bloodGroup: string
  address: string
  photoUrl: string
  bio: string
  languages: string[]
  inPersonFee: number
  onlineFee: number
  consultationType: string
  submittedOn: string | null
  approvedOn: string | null
  documents: AdminHospitalDocument[] // same shape as hospital documents
}

// CHANGED: Users page cards
export type AdminUserStats = {
  total: number
  active: number
  blocked: number
}

// CHANGED: what the users list thunk sends
export type AdminUserListParams = {
  page: number
  limit: number
  search: string
  role: string
  status: string
}

// CHANGED: reject a hospital's doctor request
export type AdminHospitalDoctorRejectRequest = {
  userId: string
  id: string // linkId
  reason: string
}

// CHANGED: what the API sends back after approve / reject
export type AdminHospitalDoctorReviewed = {
  linkId: string
  status: HospitalDoctorLinkStatus
  rejectReason: string
  reviewedOn: string
}
