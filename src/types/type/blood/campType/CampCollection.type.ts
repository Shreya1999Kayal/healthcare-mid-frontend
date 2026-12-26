// CHANGED: camp Collections (same names as toCollectionData in the backend)

export type CampCollectionBloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-"

export type CampCollectionUnits = Record<CampCollectionBloodGroup, number>

export type CampCollectionStatus = "saved" | "handedOver" | "accepted" | "rejected"

// filter pills: All + every status
export type CampCollectionFilter = "all" | CampCollectionStatus

export type CampCollection = {
  id: string
  campTitle: string
  campDate: string // "yyyy-mm-dd"
  venue: string
  bankName: string // partner bank
  organiserName: string // camp organiser (shown to the bank)
  units: CampCollectionUnits
  totalUnits: number
  status: CampCollectionStatus
  handedOverAt: string | null
  acceptedAt: string | null
  rejectReason: string
  unmarkedDonors?: number // CHANGED: camp side only
}

export type CampCollectionCounts = Record<CampCollectionFilter, number>
