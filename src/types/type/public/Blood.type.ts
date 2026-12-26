export type BloodService = {
  id: string
  title: string
  description: string
  highlight: string // short privacy-safe line, e.g. "120+ donors registered"
  image: string
  path: string
  buttonLabel: string
}

// export type BloodTab = "camps" | "donors" | "blood-banks"
export type CampView = "upcoming" | "past" // CHANGED: was "existing"
export type BankView = "hospital" | "organisation"
export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "O+" | "O-" | "AB+" | "AB-"

export type SwitchOption<T extends string> = {
  id: T
  label: string
}

// CHANGED: real camp from the API (was the mock BloodCamp)
export type PublicCamp = {
  id: string
  title: string
  date: string // yyyy-mm-dd
  startTime: string
  endTime: string
  venue: string
  city: string
  note: string
  isUpcoming: boolean
  unitsCollected: number
  organiserName: string
  organiserPhoto: string
}

// Hospital blood banks only store the extra details; name, location and address come from hospitalsList
export type BloodStock = Record<BloodGroup, number> // units available per blood group

export type HospitalBloodBank = {
  hospitalId: string
  phone: string
  timings: string
  stock: BloodStock
}

// CHANGED: real bank from the API
export type BloodBankItem = {
  id: string
  type: BankView
  name: string
  address: string
  phone: string
  timings: string
  availableGroups: BloodGroup[]
}

// CHANGED: counts for the Home blood cards
export type BloodSummary = {
  donorCount: number
  bankCount: number
  nextCamp: { date: string; city: string } | null
}

export type CampReview = {
  id: string
  name: string
  rating: number // 1 to 5
  comment: string
}

export type CampPastEvent = {
  id: string
  title: string
  date: string // yyyy-mm-dd
  units: number
}

// CHANGED: real organiser details (totalKg and donatedTo removed - no real data for them)
export type PublicCampOrganiser = {
  name: string
  photoUrl: string
  about: string
  city: string
  since: number
  campsHeld: number
  totalUnits: number
  partnerBanks: string[]
  averageRating: number
  totalReviews: number
  pastEvents: CampPastEvent[]
  reviews: CampReview[]
}

// CHANGED
export type PublicCampDetails = {
  camp: PublicCamp
  organiser: PublicCampOrganiser
}
