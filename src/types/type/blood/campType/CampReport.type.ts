import type { CampCollectionStatus, CampCollectionUnits } from "./CampCollection.type"

// CHANGED: camp Reports (same names as campReportController)
export type CampReportStats = {
  campsHeld: number
  upcomingCamps: number
  cancelledCamps: number
  donorsDonated: number
  donorsRegistered: number
  donorsDeferred: number
  sevaDonors: number
  outsiderDonors: number
  unitsCollected: number
  unitsAccepted: number
  pendingHandovers: number
}

export type CampReportRow = {
  collectionId: string
  campTitle: string
  campDate: string // "yyyy-mm-dd"
  venue: string
  targetUnits: number
  unitsCollected: number
  donors: number
  status: CampCollectionStatus
}

export type CampReportBank = {
  bankId: string
  bankName: string
  city: string
  handovers: number
  units: number
}

export type CampReportByBloodGroup = CampCollectionUnits
