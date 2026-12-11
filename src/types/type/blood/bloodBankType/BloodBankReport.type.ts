// CHANGED: real API shape (hospital name + location come from the API, no hospitalsList lookup)
export type HospitalSupply = {
  hospitalId: string
  hospitalName: string
  location: string
  requests: number
  units: number
}

export type PartnerHospital = {
  hospitalId: string
  hospitalName: string
  location: string
  since: number // year of first delivery
}

export type BloodReportStats = {
  unitsSupplied: number
  requestsServed: number
  partnerHospitals: number
}
