// CHANGED: new file, patient emergency requests + ambulance tracking (same names the backend sends)

export type EmergencyRequestType = "ambulance" | "arrival" | "bed"

export type EmergencyRequestStatus = "pending" | "accepted" | "rejected" | "cancelled" | "completed" | "expired"

export type TripPhase = "to-patient" | "to-hospital"

export type ApiRequestAmbulance = {
  vehicleNo: string
  driver: string
  driverPhone: string
}

// One request (same as toRequestData in the backend)
export type ApiEmergencyRequest = {
  id: string
  type: EmergencyRequestType
  status: EmergencyRequestStatus
  bedCategory: string
  etaMinutes: number | null // "I'm coming" ETA typed by the patient
  note: string
  hospitalNote: string
  lat: number | null // patient
  lng: number | null
  locationUpdatedAt: string | null
  hospitalId: string
  hospitalName: string
  emergencyPhone: string
  branchId: string
  branchName: string
  branchAddress: string
  branchPhone: string
  branchLat: number | null
  branchLng: number | null
  patientName: string
  patientPhone: string
  ambulance: ApiRequestAmbulance | null
  wardName: string
  expiresAt: string | null // bed hold ends
  createdAt: string
  updatedAt: string
  // live ambulance
  ambulanceLat: number | null
  ambulanceLng: number | null
  ambulanceUpdatedAt: string | null
  tripStartedAt: string | null
  pickedUpAt: string | null
  tripPhase: TripPhase
  distanceKm: number | null
  etaMinutesLeft: number | null
  isSignalLost: boolean
}

// POST body
export type CreateEmergencyRequestBody = {
  hospitalId: string
  branchId: string
  type: EmergencyRequestType
  bedCategory?: string
  etaMinutes: number | null
  note: string
  lat: number | null
  lng: number | null
}

// PATCH /:id/location
export type EmergencyRequestLocationBody = {
  id: string
  lat: number
  lng: number
}

// Dialog for Request ambulance / I'm coming / Book bed (kept in Redux, no useState)
export type EmergencyRequestDialog = {
  open: boolean
  type: EmergencyRequestType
  hospitalId: string
  hospitalName: string
  branchOptions: { id: string; name: string }[] // accepting ER branches
  bedOptions: { category: string; free: number }[] // bed types with free beds
  branchId: string
  bedCategory: string
  etaMinutes: string // text from the input
  note: string
}

export type OpenEmergencyDialogPayload = Pick<
  EmergencyRequestDialog,
  "type" | "hospitalId" | "hospitalName" | "branchOptions" | "bedOptions"
>

export type EmergencyDialogField = "branchId" | "bedCategory" | "etaMinutes" | "note"

export type EmergencyDialogFieldPayload = {
  name: EmergencyDialogField
  value: string
}
