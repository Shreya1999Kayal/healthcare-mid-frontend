import type { CampEventView } from "../campType/CampEvent.type"

export type DonorCampRegistrationStatus =
  | "invited"
  | "declined"
  | "registered"
  | "attended"
  | "donated"
  | "deferred"

export type DonorCampRegistration = {
  id: string
  bloodCampId: string
  campTitle: string
  campDate: string
  campView: CampEventView
  campCancelled: boolean
  donorType: "seva" | "outsider"
  source: "self" | "invite" | "organiser"
  status: DonorCampRegistrationStatus
  name: string
  campCity: string
  campVenue: string
  campAddress: string
}

// CHANGED: one upcoming camp from GET /donor/camps (donor can self-register)
export type DonorUpcomingCamp = {
  id: string
  title: string
  date: string
  startTime: string
  endTime: string
  venue: string
  city: string
  address: string
  organiser: string
  myStatus: DonorCampRegistrationStatus | "" // "" = not joined yet
  registrationId: string
  ineligibleReason: string // "" = can register
}
