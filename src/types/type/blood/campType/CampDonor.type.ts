import type { CampEventView } from "./CampEvent.type"

// CHANGED: real camp donors (was Donor & { eligible } from the mock donorsList)
export type CampDonorStatus = "invited" | "declined" | "registered" | "attended" | "donated" | "deferred"
export type CampDonorFilter = "all" | CampDonorStatus
export type CampDonorType = "seva" | "outsider"
export type CampDonorTypeFilter = "all" | CampDonorType
export type CampDonorSource = "self" | "invite" | "organiser"
export type CampMarkStatus = "attended" | "donated" | "deferred"

// same shape as toRegistrationRows in the backend
export type CampDonorRow = {
  id: string
  bloodCampId: string
  campTitle: string
  campDate: string
  campView: CampEventView
  campCancelled: boolean
  donorType: CampDonorType
  source: CampDonorSource
  status: CampDonorStatus
  name: string
  phone: string
  bloodGroup: string
  city: string
  gender: string
  totalDonations: number | null // null = outsider
  lastDonationDate: string // "" = first-time
  deferReason: string
  unitsDonated: number
  collectionLocked: boolean // CHANGED: units already handed over to the bank
}

export type CampEligibleDonor = {
  userId: string
  name: string
  bloodGroup: string
  city: string
  lastDonationDate: string
  totalDonations: number
}

// form is all text, like CampEventFormValues
export type CampOutsiderValues = {
  name: string
  phone: string
  bloodGroup: string
  age: string
  gender: string
}

export type CampOutsiderErrors = Partial<Record<keyof CampOutsiderValues, string>>

export type CampOutsiderPayload = Omit<CampOutsiderValues, "age"> & { bloodCampId: string; age: number }

export type CampStatusPayload = {
  status: CampMarkStatus
  unitsDonated?: number
  deferReason?: string
}
