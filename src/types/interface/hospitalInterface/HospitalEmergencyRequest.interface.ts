import type {
  AcceptDialogValues,
  ApiHospitalEmergencyRequest,
} from "../../type/hospitalType/HospitalEmergencyRequest.type"

// CHANGED: new file
export interface HospitalEmergencyRequestState {
  requests: ApiHospitalEmergencyRequest[] // only open ones (pending + accepted)
  isLoading: boolean
  error: string | null
  isSaving: boolean
  acceptDialog: AcceptDialogValues
}

export interface EmergencyRequestCardProps {
  request: ApiHospitalEmergencyRequest
}
