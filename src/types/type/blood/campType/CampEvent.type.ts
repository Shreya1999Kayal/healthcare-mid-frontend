// CHANGED: matches getCampData in bloodCampController
export type CampEventView = "upcoming" | "today" | "past" // own type, public CampView is not touched
export type CampEventStatus = "scheduled" | "cancelled"

export type CampEventPartner = {
  id: string
  bankName: string
  city: string
}

export type CampEvent = {
  id: string
  title: string
  date: string // yyyy-mm-dd
  startTime: string // HH:mm
  endTime: string
  venue: string
  city: string
  address: string
  note: string
  targetUnits: number
  partnerBank: CampEventPartner | null
  status: CampEventStatus
  cancelReason: string
  unitsCollected: number | null
  registrations: number
  view: CampEventView // worked out by the backend
}

export type CampEventCounts = Record<CampEventView, number>

// Everything is text in the form
export type CampEventFormValues = {
  title: string
  date: string
  startTime: string
  endTime: string
  venue: string
  city: string
  address: string
  targetUnits: string
  partnerBankId: string
  note: string
}

// fields shown by BloodBankFieldInput (partner bank has its own select)
export type CampEventFieldName = Exclude<keyof CampEventFormValues, "partnerBankId">

export type CampEventFormErrors = Partial<Record<keyof CampEventFormValues, string>>

// what is sent to the API (targetUnits as a number)
export type CampEventPayload = Omit<CampEventFormValues, "targetUnits"> & { targetUnits: number }
