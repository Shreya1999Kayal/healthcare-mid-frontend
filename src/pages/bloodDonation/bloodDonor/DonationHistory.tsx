import { useEffect, useState } from "react" // CHANGED
import { Inbox } from "lucide-react"
import { useOutletContext } from "react-router-dom"
import type { DonorOutletContext } from "../../../types/interface/blood/donorInterface/DonorDashboard.interface"
import type { DonationRecordFilter } from "../../../types/type/blood/donorType/DonorRecord.type"
import EligibilityCard from "../../../components/bloodDonation/bloodDonor/EligibilityCard"
import { recordFilters } from "../../../constants/blood/donorConstants/donorRecord.constants"
import { filterDonationRecords, getDonorEligibility, sortRecordsNewestFirst } from "../../../services/helper/blood/donorHelper/donorRecord.helper"
import { getDonorTodayIso, donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import DonationRecordsTable from "../../../components/bloodDonation/bloodDonor/DonationRecordsTable"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { getDonorDonationRecordsThunk } from "../../../store/slice/donorDonationRecord.slice"

const DonationHistory = () => {
  const dispatch = useAppDispatch()
  const { lastDonationDate } = useOutletContext<DonorOutletContext>()
  const { records, isLoading, error } = useAppSelector((state) => state.donorDonationRecords)
  const [filter, setFilter] = useState<DonationRecordFilter>("all")

  // CHANGED: fresh records every time the page opens (after "Mark donated" or a camp donation)
  useEffect(() => {
    void dispatch(getDonorDonationRecordsThunk())
  }, [dispatch])

  const eligibility = getDonorEligibility(records, getDonorTodayIso(), lastDonationDate)
  const shownRecords = sortRecordsNewestFirst(filterDonationRecords(records, filter))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Donation records</h1>
        <p className="text-sm text-blood-muted">All your patient and camp donations, including their date, place and units.</p>
      </div>

      <EligibilityCard eligibility={eligibility} />

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={() => void dispatch(getDonorDonationRecordsThunk())} className="mt-2 font-semibold underline">
            Try again
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {recordFilters.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            className={filter === option.value
              ? "rounded-full bg-blood-primary px-4 py-1.5 text-xs font-semibold text-white"
              : "rounded-full border border-blood-border bg-white px-4 py-1.5 text-xs font-semibold text-blood-navy hover:bg-blood-bg"}
          >
            {option.label} ({filterDonationRecords(records, option.value).length})
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-blood-muted">Loading donation records...</p>
      ) : shownRecords.length === 0 ? (
        <div className={donorCardClass + " flex flex-col items-center py-12 text-center"}>
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blood-bg-soft text-blood-primary-dark">
            <Inbox size={26} />
          </span>
          <p className="mt-4 font-semibold text-blood-navy">No records here</p>
          <p className="text-sm text-blood-muted">{records.length === 0 ? "Your first donation will show here." : "Try another tab."}</p>
        </div>
      ) : (
        <DonationRecordsTable records={shownRecords} />
      )}
    </div>
  )
}

export default DonationHistory
