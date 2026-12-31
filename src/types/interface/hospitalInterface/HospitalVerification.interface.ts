import type {
  HospitalVerification,
  VerificationDocumentConfig,
  VerificationDocumentKey,
  VerificationDocuments,
  VerificationFile,
  VerificationFormValues,
  VerificationStatus,
} from "../../type/hospitalType/HospitalVerification.type"
import type { HospitalBranch } from "../../type/hospitalType/HospitalBranch.type" // CHANGED
import type { HospitalDepartment } from "../../type/hospitalType/HospitalDepartment.type" // CHANGED: for departments in state
import type { HospitalWard } from "../../type/hospitalType/HospitalBed.type" // CHANGED: for wards in state
import type { AmbulanceVehicle } from "../../type/hospitalType/HospitalAmbulance.type" // CHANGED: for ambulances in state
import type { BloodStockItem } from "../../type/hospitalType/HospitalBlood.type" // CHANGED: for blood stock in state
import type { EmergencyCase } from "../../type/hospitalType/HospitalEmergency.type" // CHANGED: for emergency cases in state
import type { HospitalStaff } from "../../type/hospitalType/HospitalStaff.type" // CHANGED: for staff in state
import type { HospitalProfileDetails } from "../../type/hospitalType/HospitalProfile.type" // CHANGED: for profile in state

export interface VerificationStatusBannerProps {
  verification: HospitalVerification
}

export interface VerificationFormProps {
  verification: HospitalVerification
  onSubmit: (details: VerificationFormValues, documents: VerificationDocuments) => void
  onCancel?: () => void
}

export interface VerificationFileFieldProps {
  config: VerificationDocumentConfig
  file: VerificationFile
  error?: string
  onPick: (key: VerificationDocumentKey, file: File) => void
}

export interface VerificationSummaryProps {
  verification: HospitalVerification
  onEdit?: () => void
}

export interface HospitalLockedSectionProps {
  hospitalId: string
  status: VerificationStatus
}

// CHANGED: Redux state for the hospital slice (like AuthState)
export interface HospitalState {
  verification: HospitalVerification | null // null until the API answers
  branches: HospitalBranch[] // CHANGED
  departments: HospitalDepartment[] // CHANGED: departments from the API
  wards: HospitalWard[] // CHANGED: wards from the API
  approvedBeds: number // CHANGED: hospital's total beds = limit for all wards
  ambulances: AmbulanceVehicle[] // CHANGED: ambulances from the API
  emergencyCases: EmergencyCase[] // CHANGED: emergency cases from the API
  emergencyBranchFilter: string // CHANGED: branch pill on the Emergency page ("all" or a branch id)
  bloodStock: BloodStockItem[] // CHANGED: hospital's own blood stock from the API
  staff: HospitalStaff[] // CHANGED: staff from the API
  profile: HospitalProfileDetails | null // CHANGED: null until the API answers
  profileEditing: boolean // CHANGED: view / edit mode on the Profile page (no useState)
  isLoading: boolean
  isError: string | null
}
