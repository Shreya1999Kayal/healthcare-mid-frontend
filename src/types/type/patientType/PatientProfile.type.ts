import type { PatientProfileValues } from "./PatientDashboard.type"

// What the backend sends inside { profile }
export type ApiPatientProfile = {
  isAdded: boolean // false = not added yet
  name: string
  email: string
  phone: string
  photo: string
  age: number
  gender: string
  bloodGroup: string
  address: string
  emergencyName: string
  emergencyPhone: string
}

// POST / PUT body (name, email, phone are NOT sent, they come from the account)
export type PatientProfileRequest = {
  age: number
  gender: string
  bloodGroup: string
  address: string
  emergencyName: string
  emergencyPhone: string
}

// One input changed
export type PatientProfileFieldPayload = {
  name: keyof PatientProfileValues
  value: string
}
