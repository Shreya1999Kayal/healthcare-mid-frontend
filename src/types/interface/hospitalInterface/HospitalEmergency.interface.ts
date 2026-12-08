import type {
  EmergencyAssignRequest,
  EmergencyCase,
  EmergencyCaseFormValues,
  EmergencyStatusRequest,
  EmergencyTimelineItem,
} from "../../type/hospitalType/HospitalEmergency.type"
import type { HospitalBranch } from "../../type/hospitalType/HospitalBranch.type"
import type { HospitalDepartment } from "../../type/hospitalType/HospitalDepartment.type"
import type { HospitalWard } from "../../type/hospitalType/HospitalBed.type"
import type { AmbulanceVehicle } from "../../type/hospitalType/HospitalAmbulance.type"

export interface EmergencyCaseCardProps {
  emergencyCase: EmergencyCase
  departments: HospitalDepartment[] // CHANGED: open departments
  wards: HospitalWard[] // CHANGED: wards with a free bed
  detailsPath?: string // CHANGED: link to the case page (not shown on the case page itself)
  onAssign: (request: EmergencyAssignRequest) => void // CHANGED: department + doctor
  onStatusChange: (request: EmergencyStatusRequest) => void // CHANGED: status + ward / transfer
}

export interface EmergencyCaseFormProps {
  emergencyCase?: EmergencyCase // CHANGED: filled = edit
  branches: HospitalBranch[] // CHANGED: active branches
  departments: HospitalDepartment[] // CHANGED: open departments
  ambulances: AmbulanceVehicle[] // CHANGED: available ambulances
  onSave: (values: EmergencyCaseFormValues) => void
  onCancel: () => void
}

// CHANGED
export interface EmergencyTimelineProps {
  timeline: EmergencyTimelineItem[]
}

// CHANGED
export interface EmergencyErStatusProps {
  branches: HospitalBranch[]
  onToggle: (branch: HospitalBranch) => void
}
