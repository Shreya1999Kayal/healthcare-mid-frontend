import type {
  CampCollection,
  CampCollectionCounts,
  CampCollectionFilter,
  CampCollectionUnits,
} from "../../../type/blood/campType/CampCollection.type"

// CHANGED: camp Collections slice state (no useState in the page)
export interface CampCollectionState {
  collections: CampCollection[]
  counts: CampCollectionCounts
  filter: CampCollectionFilter
  busyId: string | null // card whose button is working
  isLoading: boolean
  isError: string | null
}

// CHANGED: blood bank Camp handovers slice state
export interface BloodBankHandoverState {
  handovers: CampCollection[]
  rejectTarget: CampCollection | null // card whose reject box is open
  rejectReason: string
  rejectError: string
  busyId: string | null
  isLoading: boolean
  isError: string | null
}

export interface CampCollectionUnitsGridProps {
  units: CampCollectionUnits
}

export interface CampCollectionCardProps {
  collection: CampCollection
  isBusy: boolean
  onRecount: (collection: CampCollection) => void
  onHandOver: (collection: CampCollection) => void
}
