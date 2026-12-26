import { useEffect } from "react"
import { Droplets, PackageCheck, Tent, Users } from "lucide-react"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { getCampReportsThunk } from "../../../store/slice/campReport.slice"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import BloodBankSummaryCard from "../../../components/bloodDonation/bloodBank/BloodBankSummaryCard"
import BloodBankEmptyState from "../../../components/bloodDonation/bloodBank/BloodBankEmptyState"
import CampCollectionUnitsGrid from "../../../components/bloodDonation/bloodCamp/CampCollectionUnitsGrid"
import CampReportCampsTable from "../../../components/bloodDonation/bloodCamp/CampReportCampsTable"
import CampReportBanksList from "../../../components/bloodDonation/bloodCamp/CampReportBanksList"

// CHANGED: new camp section - reports from camps, donors and collections (not hospital deliveries)
const CampReports = () => {
  const dispatch = useAppDispatch()
  const { stats, byBloodGroup, perCamp, byBank, isLoading, isError } = useAppSelector((state) => state.campReport)

  // load real reports every time the page opens
  useEffect(() => {
    dispatch(getCampReportsThunk())
  }, [dispatch])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Reports</h1>
        <p className="text-sm text-blood-muted">How your camps did: donors, units collected and units your banks accepted.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <BloodBankSummaryCard
          label="Camps held"
          value={stats.campsHeld}
          hint={`${stats.upcomingCamps} upcoming · ${stats.cancelledCamps} cancelled`}
          icon={Tent}
        />
        <BloodBankSummaryCard
          label="Donors donated"
          value={stats.donorsDonated}
          hint={`Of ${stats.donorsRegistered} registered · ${stats.donorsDeferred} deferred`}
          icon={Users}
        />
        <BloodBankSummaryCard
          label="Units collected"
          value={stats.unitsCollected}
          hint={`Seva ${stats.sevaDonors} · walk-in ${stats.outsiderDonors} donors`}
          icon={Droplets}
        />
        <BloodBankSummaryCard
          label="Units accepted"
          value={stats.unitsAccepted}
          hint={`${stats.pendingHandovers} handover waiting`}
          icon={PackageCheck}
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-blood-muted">Loading reports...</p>
      ) : isError ? (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{isError}</p>
      ) : perCamp.length === 0 ? (
        <BloodBankEmptyState title="No reports yet" message="Reports appear after a camp ends and its collection is saved." />
      ) : (
        <>
          <section className={bloodBankCardClass}>
            <h2 className="mb-4 text-lg font-bold text-blood-navy">Units by blood group</h2>
            <CampCollectionUnitsGrid units={byBloodGroup} />
          </section>
          <CampReportCampsTable rows={perCamp} />
          {byBank.length > 0 && <CampReportBanksList banks={byBank} />}
        </>
      )}
    </div>
  )
}

export default CampReports
