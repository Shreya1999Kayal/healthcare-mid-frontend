import type { ReactNode } from "react"
import type { AdminStatusStyle } from "../../type/adminType/AdminDashboard.type"
// CHANGED: added AdminDoctorRow, AdminDoctorStats, AdminDoctorDetails
import type {
  AdminAmbulance, // CHANGED: admin Beds and ambulances
  AdminAppointment, // CHANGED
  AdminAppointmentStats, // CHANGED
  AdminBedAmbulanceSummary, // CHANGED
  AdminBloodBank, // CHANGED: admin Blood banks
  AdminBloodBankStats, // CHANGED
  AdminBloodBankTab, // CHANGED
  AdminBloodRequest, // CHANGED: admin Blood requests
  AdminBloodRequestStats, // CHANGED
  AdminCamp, // CHANGED
  AdminDoctorActivityStats, // CHANGED
  AdminDoctorDetails,
  AdminDoctorRow,
  AdminDoctorSectionName, // CHANGED
  AdminDoctorSectionStatus, // CHANGED
  AdminDoctorStats,
  AdminDonor, // CHANGED: admin Donors
  AdminDonorStats, // CHANGED
  AdminEmergencyCase, // CHANGED
  AdminEmergencyStats, // CHANGED
  AdminFeedback, // CHANGED: admin Feedback and reviews
  AdminFeedbackStats, // CHANGED
  AdminFeedbackStatus, // CHANGED: was used on line 221 but never imported
  AdminFilterOption,
  AdminHospital,
  AdminHospitalCapacity, // CHANGED
  AdminHospitalDetails,
  AdminPagination,
  AdminUser, // CHANGED
  AdminUserStats, // CHANGED
} from "../../type/adminType/AdminManagement.type"
import type { DoctorChamber } from "../../type/doctorType/DoctorChambers.type" // CHANGED
import type { ChamberSchedule, DoctorLeave, SpecialSchedule } from "../../type/doctorType/DoctorSchedule.type" // CHANGED
import type { HospitalBranch } from "../../type/hospitalType/HospitalBranch.type" // CHANGED
import type { HospitalDepartment } from "../../type/hospitalType/HospitalDepartment.type" // CHANGED
import type { HospitalWard } from "../../type/hospitalType/HospitalBed.type" // CHANGED
import type { AmbulanceVehicle } from "../../type/hospitalType/HospitalAmbulance.type" // CHANGED
import type { HospitalDoctorRequest } from "../../type/hospitalType/HospitalDoctor.type" // CHANGED
import type { AdminDetail } from "../../type/adminType/AdminVerification.type"
// CHANGED: same types as the doctor dashboard, because the API is the same
import type { DoctorApiAppointment } from "../../type/doctorType/DoctorAppointments.type"
import type { ConsultationItem, PastConsultation } from "../../type/doctorType/DoctorConsultations.type"
import type { DoctorFollowUp } from "../../type/doctorType/DoctorFollowUps.type"
import type { DoctorPatientRow } from "../../type/doctorType/DoctorPatients.type"
import type { DoctorPrescription } from "../../type/doctorType/DoctorPrescriptions.type"
import type { QueueItem } from "../../type/doctorType/DoctorQueue.type"
import type { DoctorReview } from "../../type/doctorType/DoctorReviews.type"

export interface AdminPageHeaderProps {
  title: string
  subtitle: string
}

export interface AdminMessageProps {
  message: string
}

export interface AdminStatusBadgeProps {
  style: AdminStatusStyle
}

// One select in the filter bar
export interface AdminFilter {
  label: string // text of the "All ..." option
  value: string
  options: AdminFilterOption[]
  onChange: (value: string) => void
}

export interface AdminFilterBarProps {
  search: string
  onSearch: (value: string) => void
  placeholder: string
  filters: AdminFilter[]
}

export interface AdminTableProps {
  headers: string[]
  isEmpty: boolean
  children: ReactNode
}

export interface AdminInfoModalProps {
  title: string
  subtitle: string
  details: AdminDetail[]
  onClose: () => void
}

export interface AdminRejectModalProps {
  title: string
  onReject: (reason: string) => void
  onClose: () => void
}

// CHANGED: state of adminHospital.slice (like CategoryStateType in the sample)
export interface AdminHospitalState {
  isLoading: boolean
  isError: string | null
  adminHospitals: AdminHospital[]
  dialog: {
    hospitalDialog: boolean // View modal open
    isView: AdminHospital | null // hospital shown in the modal
  }
  pagination: AdminPagination
}

// CHANGED: state of adminHospitalDetails.slice (one hospital opened from View)
export interface AdminHospitalDetailsState {
  isLoading: boolean // Overview details loading
  isError: string | null
  details: AdminHospitalDetails | null
  branches: HospitalBranch[]
  departments: HospitalDepartment[]
  wards: HospitalWard[]
  ambulances: AmbulanceVehicle[] // CHANGED: ambulances of this hospital
  doctorLinks: HospitalDoctorRequest[] // CHANGED: pending + approved + rejected doctors of this hospital
  reject: {
    id: string | null // CHANGED: request whose reason box is open (no useState)
    reason: string
  }
  busyId: string // CHANGED: request being approved / rejected
  form: {
    isOpen: boolean // Add / Edit form open in the current tab
    editId: string | null // null = add, id = edit
  }
}

// CHANGED: every CRUD tab gets the hospital's userId
export interface AdminHospitalTabProps {
  userId: string
}

export interface AdminHospitalOverviewProps {
  details: AdminHospitalDetails
}

// CHANGED: state of adminDoctor.slice (list page, filters live here so no useState)
export interface AdminDoctorState {
  isLoading: boolean
  isError: string | null
  adminDoctors: AdminDoctorRow[]
  stats: AdminDoctorStats
  specialisations: string[]
  filters: {
    search: string
    specialisation: string // ADMIN_ALL = all
    status: string // ADMIN_ALL = all
  }
  pagination: AdminPagination
}

// CHANGED: state of adminDoctorDetails.slice (one doctor opened from View)
export interface AdminDoctorDetailsState {
  isLoading: boolean
  isError: string | null
  details: AdminDoctorDetails | null
  chambers: DoctorChamber[]
  selectedChamberId: string // chamber shown on the Schedule tab
  scheduleLoading: boolean
  schedule: ChamberSchedule | null
  leaves: DoctorLeave[]
  specials: SpecialSchedule[]
  // CHANGED: data of the new tabs + Overview
  sectionStatus: Record<AdminDoctorSectionName, AdminDoctorSectionStatus>
  sectionError: string
  stats: AdminDoctorActivityStats | null
  reviews: DoctorReview[]
  appointments: DoctorApiAppointment[]
  queue: QueueItem[]
  avgMinutes: number
  todayConsultations: ConsultationItem[]
  pastConsultations: PastConsultation[]
  patients: DoctorPatientRow[]
  prescriptions: DoctorPrescription[]
  followUps: DoctorFollowUp[]
}

export interface AdminDoctorOverviewProps {
  details: AdminDoctorDetails
}

// CHANGED: tabs that have no API yet
export interface AdminDoctorEmptyTabProps {
  text: string
}

// CHANGED: shows loading / error / empty / data for one section
export interface AdminDoctorSectionProps {
  section: AdminDoctorSectionName
  isEmpty: boolean
  emptyText: string
  children: ReactNode
}

// CHANGED: Users page state (same shape as AdminDoctorState)
export interface AdminUserState {
  isLoading: boolean
  isError: string | null
  adminUsers: AdminUser[]
  stats: AdminUserStats
  filters: {
    search: string
    role: string
    status: string
  }
  pagination: AdminPagination
}

// CHANGED: new, state of adminBloodBank.slice
export interface AdminBloodBankState {
  isLoading: boolean
  isError: string | null
  banks: AdminBloodBank[]
  camps: AdminCamp[]
  stats: AdminBloodBankStats
  tab: AdminBloodBankTab
  filters: {
    search: string
    campStatus: string // ADMIN_ALL = all
  }
  pagination: AdminPagination
}

// CHANGED: state of adminAppointment.slice
export interface AdminAppointmentState {
  isLoading: boolean
  isError: string | null
  adminAppointments: AdminAppointment[]
  stats: AdminAppointmentStats
  doctorOptions: AdminFilterOption[]
  hospitalOptions: AdminFilterOption[]
  filters: {
    search: string
    doctorId: string
    hospitalId: string
    status: string
  }
  pagination: AdminPagination
}

// CHANGED: admin Emergency page state (same shape as AdminAppointmentState)
export interface AdminEmergencyState {
  isLoading: boolean
  isError: string | null
  cases: AdminEmergencyCase[]
  stats: AdminEmergencyStats
  hospitalOptions: AdminFilterOption[]
  filters: {
    search: string
    hospitalId: string
    status: string
  }
  pagination: AdminPagination
}

// CHANGED: admin Beds and ambulances page state (whole list loaded once, filtered in the page)
export interface AdminBedAmbulanceState {
  isLoading: boolean
  isError: string | null
  summary: AdminBedAmbulanceSummary
  beds: AdminHospitalCapacity[]
  ambulances: AdminAmbulance[]
  hospitalOptions: AdminFilterOption[]
  filters: {
    search: string
    hospitalId: string
    status: string
  }
}

// CHANGED: admin Feedback and reviews page state
export interface AdminFeedbackState {
  isLoading: boolean
  isSaving: boolean // approve / reject in progress
  isError: string | null
  reviews: AdminFeedback[]
  stats: AdminFeedbackStats
  filters: {
    status: AdminFeedbackStatus
    target: string
    search: string
  }
  rejectId: string // review whose reject popup is open ("" = closed)
  message: string // success message on top
}

// CHANGED: new, state of adminDonor.slice
export interface AdminDonorState {
  isLoading: boolean
  isError: string | null
  donors: AdminDonor[]
  stats: AdminDonorStats
  filters: {
    search: string
    bloodGroup: string // ADMIN_ALL = all
    eligibility: string
    status: string
  }
  pagination: AdminPagination
}

// CHANGED: new, state of adminBloodRequest.slice
export interface AdminBloodRequestState {
  isLoading: boolean
  isError: string | null
  requests: AdminBloodRequest[]
  stats: AdminBloodRequestStats
  filters: {
    search: string
    status: string // ADMIN_ALL = all
    bloodGroup: string
    urgency: string
    source: string
  }
  pagination: AdminPagination
}
