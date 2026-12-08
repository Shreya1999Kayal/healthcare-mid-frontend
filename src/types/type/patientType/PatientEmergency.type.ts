// CHANGED: new file, patient Emergency types (same names the backend sends)

// One 24x7 ER branch
export type ApiPatientEmergencyBranch = {
  id: string
  name: string
  city: string
  address: string
  pincode: string
  phone: string
  erAccepting: boolean // false = diverting ambulances
  lat: number | null // CHANGED: map pin (null = hospital has not set it)
  lng: number | null // CHANGED
}

// Free beds of one category (all wards of that category added)
export type ApiPatientEmergencyBed = {
  category: string // "general" | "icu" | "emergency" ...
  free: number
  total: number
}

// One hospital card (list) and the details page use the same shape
export type ApiPatientEmergencyHospital = {
  id: string
  hospitalName: string
  emergencyPhone: string
  city: string
  address: string
  branches: ApiPatientEmergencyBranch[]
  beds: ApiPatientEmergencyBed[]
  totalFreeBeds: number
  ambulancesAvailable: number
  isAccepting: boolean // at least one branch accepting
}

// GET /patient/emergency data
export type ApiPatientEmergencyList = {
  hospitals: ApiPatientEmergencyHospital[]
  total: number
}

export type PatientEmergencyFilterOptions = {
  cities: string[]
}

// Sent as query params
export type PatientEmergencyFilters = {
  search: string
  city: string
  acceptingOnly: boolean
}

// One dropdown changed
export type PatientEmergencyFilterPayload = {
  name: "city"
  value: string
}
