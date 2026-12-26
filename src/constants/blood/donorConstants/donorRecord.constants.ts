import type { DonationSource, DonationRecordFilter } from "../../../types/type/blood/donorType/DonorRecord.type"

export const DONATION_GAP_DAYS = 90

export const donationSourceLabels: Record<DonationSource, string> = {
  patient: "Patient donation",
  camp: "Blood camp",
}

export const recordFilters: { value: DonationRecordFilter; label: string }[] = [
  { value: "all", label: "All donations" },
  { value: "patient", label: "To patients" },
  { value: "camp", label: "At camps" },
]
