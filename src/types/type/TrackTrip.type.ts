import type { TripPhase } from "./patientType/PatientEmergencyRequest.type"

// CHANGED: new file, public driver page (same names as toTripData in the backend)
export type ApiTrackTrip = {
  hospitalName: string
  vehicleNo: string
  patientName: string
  patientPhone: string
  note: string
  pickupLat: number | null
  pickupLng: number | null
  branchName: string
  branchAddress: string
  branchPhone: string
  branchLat: number | null
  branchLng: number | null
  tripPhase: TripPhase
  tripStartedAt: string | null
  pickedUpAt: string | null
  ambulanceLat: number | null
  ambulanceLng: number | null
  ambulanceUpdatedAt: string | null
  distanceKm: number | null
  etaMinutesLeft: number | null
}

export type TrackLocationBody = {
  token: string
  lat: number
  lng: number
}