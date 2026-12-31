// CHANGED: new file, one row of "Patient records" (same names the backend sends)
export type PatientRecordStatus = "admitted" | "discharged" | "transferred" | "completed"

export type PatientRecord = {
  id: string
  source: "emergency" | "appointment"
  patient: string
  details: string // "25 yrs · Female" or the email
  problem: string
  doctor: string
  department: string
  ward: string
  visitDate: string // "2026-12-31"
  admittedOn: string // "" = not admitted
  dischargedOn: string // "" = still here / not admitted
  status: PatientRecordStatus
}

export type PatientRecordStats = {
  total: number
  admitted: number
  discharged: number
  completed: number
}

export type PatientRecordPagination = {
  totalItems: number
  totalPages: number
  page: number
  limit: number
}

// what the thunk sends
export type PatientRecordParams = {
  page: number
  limit: number
  search: string
  status: string // "" = all
}
