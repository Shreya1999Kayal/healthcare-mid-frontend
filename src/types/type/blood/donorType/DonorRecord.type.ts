export type DonationSource = "patient" | "camp"

export type DonationRecord = {
  id: string
  source: DonationSource
  donatedOn: string
  place: string
  units: number
}

export type DonationRecordFilter = "all" | DonationSource

export type DonorEligibility = {
  lastDonated: string | null
  eligible: boolean
  nextEligibleOn: string | null
  daysLeft: number
}
