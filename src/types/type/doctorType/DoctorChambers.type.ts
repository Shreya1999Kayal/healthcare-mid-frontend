// CHANGED: mock DoctorChamberDetail removed, these types match the backend chamber API

import type { ChamberSchedule } from "./DoctorSchedule.type" // CHANGED

export type ChamberType = "hospital" | "clinic"

// One chamber as the API sends it (hospital type: name/address/phone come from the hospital)
export type DoctorChamber = {
  id: string
  chamberType: ChamberType
  hospitalId: string | null
  name: string
  address: string
  city: string
  pincode: string
  phone: string
  room: string
  fee: number
  available: boolean // taking new bookings
  schedule: ChamberSchedule | null // CHANGED: comes with the chamber, null = not set
}

// "Add chamber" hospital dropdown (approved + active hospitals only)
export type HospitalOption = {
  id: string
  name: string
  city: string
}

// Form keeps text (fee as text) so inputs stay controlled
export type ChamberFormValues = {
  chamberType: ChamberType
  hospitalId: string
  clinicName: string
  address: string
  city: string
  pincode: string
  phone: string
  room: string
  fee: string
  available: boolean
}

// POST / PUT body (only the fields of the chosen type are sent)
export type ChamberRequest = {
  chamberType: ChamberType
  hospitalId?: string
  clinicName?: string
  address?: string
  city?: string
  pincode?: string
  phone?: string
  room: string
  fee: number
  available: boolean
}

export type ChamberUpdatePayload = {
  id: string
  data: ChamberRequest
}

export type ChamberAvailabilityPayload = {
  id: string
  available: boolean
}

export type ChamberFieldPayload = {
  name: keyof ChamberFormValues
  value: string | boolean
}

export type ChamberCounts = {
  today: number
  upcoming: number
}
