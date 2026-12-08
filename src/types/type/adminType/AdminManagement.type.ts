// CHANGED: hospital types reused by the admin hospital details page
import type { BranchSaveRequest, BranchStatusRequest } from "../hospitalType/HospitalBranch.type"
import type { DepartmentSaveRequest, DepartmentStatusRequest } from "../hospitalType/HospitalDepartment.type"
import type { WardOccupiedRequest, WardSaveRequest } from "../hospitalType/HospitalBed.type"
import type { AdminApplicantRole } from "./AdminVerification.type"
import type {
  AmbulanceDispatchRequest,
  AmbulanceSaveRequest,
  AmbulanceStatusRequest,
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
export type AdminAppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled"

export type AdminAppointment = {
  id: string
  patient: string
  doctor: string
  hospital: string
  date: string
  time: string // "10:30 AM"
  status: AdminAppointmentStatus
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

export type AdminEmergencyStatus = "incoming" | "in-treatment" | "stable" | "closed"

export type AdminEmergencyCase = {
  id: string
  patient: string
  age: number
  condition: string
  hospital: string
  city: string
  ambulance: string // "" = came on their own
  reportedAt: string // "12:40 AM"
  status: AdminEmergencyStatus
}

export type AdminHospitalCapacity = {
  id: string
  hospital: string
  city: string
  generalTotal: number
  generalFree: number
  icuTotal: number
  icuFree: number
}

export type AdminAmbulanceStatus = "available" | "on-duty" | "maintenance"

export type AdminAmbulance = {
  id: string
  vehicleNo: string
  hospital: string
  driver: string
  ambulanceType: string
  status: AdminAmbulanceStatus
}

// ---------- Feedback ----------
// New reviews wait for the admin; only approved ones are published
export type AdminReviewTarget = "doctor" | "hospital" | "bloodBank" | "camp"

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
