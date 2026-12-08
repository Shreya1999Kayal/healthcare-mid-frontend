import type { AmbulanceStatus } from "./HospitalDashboard.type"

export type AmbulanceFilter = "all" | AmbulanceStatus

export type AmbulanceType = "bls" | "als" | "patient-transport" | "neonatal"

// Filled only while the ambulance is on duty
export type AmbulanceTrip = {
  patient: string
  pickup: string
  startedAt: string // CHANGED: ISO date from the backend (was "10:45 pm")
}

export type AmbulanceVehicle = {
  id: string
  vehicleNo: string
  type: AmbulanceType
  driver: string
  driverPhone: string
  equipment: string[]
  lastServiced: string // yyyy-mm-dd
  status: AmbulanceStatus
  trip?: AmbulanceTrip
}

export type AmbulanceFormValues = {
  vehicleNo: string
  type: string
  driver: string
  driverPhone: string
  lastServiced: string // yyyy-mm-dd from the date input
  equipment: string[] // from the checkboxes
}

// Text fields only (equipment is handled with checkboxes)
export type AmbulanceFieldName = Exclude<keyof AmbulanceFormValues, "equipment">

export type AmbulanceFormErrors = Partial<Record<AmbulanceFieldName, string>>

export type AmbulanceField = {
  name: AmbulanceFieldName
  label: string
  type?: "text" | "tel" | "date"
  options?: { value: string; label: string }[] // shows a select
  placeholder?: string
}

export type TripFormErrors = Partial<Record<"patient" | "pickup", string>>

// CHANGED: what the dispatch form sends (backend sets startedAt)
export type AmbulanceTripValues = Omit<AmbulanceTrip, "startedAt">

// CHANGED: body sent to the backend for add / edit
export type AmbulancePayload = Omit<AmbulanceVehicle, "id" | "status" | "trip">

// CHANGED: thunk inputs (same idea as Ward)
export type AmbulanceSaveRequest = {
  id?: string // empty = add, filled = edit
  values: AmbulanceFormValues
}

export type AmbulanceDispatchRequest = {
  id: string
  trip: AmbulanceTripValues
}

export type AmbulanceStatusRequest = {
  id: string
  status: Exclude<AmbulanceStatus, "on-duty"> // "available" | "maintenance"
}
