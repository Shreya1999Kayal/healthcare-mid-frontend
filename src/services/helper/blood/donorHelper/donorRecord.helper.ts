import { DONATION_GAP_DAYS } from "../../../../constants/blood/donorConstants/donorRecord.constants"
import type { DonationRecord, DonationRecordFilter, DonorEligibility } from "../../../../types/type/blood/donorType/DonorRecord.type"

const DAY_IN_MS = 86_400_000
const toDate = (iso: string) => new Date(iso + "T00:00:00")
const toIso = (date: Date) =>
  date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0")

export const sortRecordsNewestFirst = (records: DonationRecord[]) =>
  [...records].sort((a, b) => b.donatedOn.localeCompare(a.donatedOn))

export const getLastDonated = (records: DonationRecord[]) =>
  sortRecordsNewestFirst(records)[0]?.donatedOn ?? null

export const getDonorEligibility = (
  records: DonationRecord[],
  todayIso: string,
  storedLastDonationDate?: string | null,
): DonorEligibility => {
  const lastDonated = storedLastDonationDate || getLastDonated(records)
  if (!lastDonated) {
    return { lastDonated: null, eligible: true, nextEligibleOn: null, daysLeft: 0 }
  }

  const next = toDate(lastDonated)
  next.setDate(next.getDate() + DONATION_GAP_DAYS)
  const daysLeft = Math.max(Math.ceil((next.getTime() - toDate(todayIso).getTime()) / DAY_IN_MS), 0)

  return {
    lastDonated,
    eligible: daysLeft === 0,
    nextEligibleOn: toIso(next),
    daysLeft,
  }
}

export const countPatientsHelped = (records: DonationRecord[]) =>
  records.filter((record) => record.source === "patient").length

export const filterDonationRecords = (records: DonationRecord[], filter: DonationRecordFilter) =>
  filter === "all" ? records : records.filter((record) => record.source === filter)
