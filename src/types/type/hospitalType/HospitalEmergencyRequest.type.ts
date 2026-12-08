import type { ApiEmergencyRequest } from "../patientType/PatientEmergencyRequest.type"

// CHANGED: new file, hospital side of patient requests

// Hospital also gets the patient profile + the driver link
export type ApiHospitalEmergencyRequest = ApiEmergencyRequest & {
  patientAge: number | null
  patientGender: string
  patientBloodGroup: string
  trackingLink: string // "" until an ambulance is accepted
}

export type HospitalRequestStatus = "accepted" | "rejected" | "completed"

export type HospitalRequestStatusBody = {
  id: string
  status: HospitalRequestStatus
  ambulanceId: string
  wardId: string
  hospitalNote: string
}

export type AcceptDialogField = "ambulanceId" | "wardId" | "hospitalNote"

export type AcceptDialogFieldPayload = {
  name: AcceptDialogField
  value: string
}

export type AcceptDialogValues = {
  open: boolean
  requestId: string
  ambulanceId: string
  wardId: string
  hospitalNote: string
}
