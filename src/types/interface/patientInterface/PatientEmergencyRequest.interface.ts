import type { LatLng } from "../../type/map.type"
import type { ApiEmergencyRequest, EmergencyRequestDialog } from "../../type/patientType/PatientEmergencyRequest.type"

// CHANGED: new file
export interface PatientEmergencyRequestState {
  requests: ApiEmergencyRequest[]
  isLoading: boolean
  error: string | null
  isSending: boolean
  patientLocation: LatLng | null
  locationError: string
  liveShareRequestId: string // "" = not sharing live location
  dialog: EmergencyRequestDialog
}

export interface PatientRequestItemProps {
  request: ApiEmergencyRequest
}
