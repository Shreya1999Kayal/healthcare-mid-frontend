import { useEffect } from "react"
import { ClipboardCheck, Droplets, Hospital } from "lucide-react"
import BloodBankSummaryCard from "../../../components/bloodDonation/bloodBank/BloodBankSummaryCard"
import TopHospitalsTable from "../../../components/bloodDonation/bloodBank/TopHospitalsTable"
import PartnerHospitalsList from "../../../components/bloodDonation/bloodBank/PartnerHospitalsList"
import BloodBankEmptyState from "../../../components/bloodDonation/bloodBank/BloodBankEmptyState"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { getBloodBankReportsThunk } from "../../../store/slice/bloodReport.slice"
// CHANGED: mock topHospitalSupply / partnerHospitals import removed

const BloodReports = () => {
  const dispatch = useAppDispatch()
  const { stats, topHospitals, partners, isLoading, isError } = useAppSelector((state) => state.bloodReport)

  // CHANGED: load real reports every time the page opens
  useEffect(() => {
    dispatch(getBloodBankReportsThunk())
  }, [dispatch])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Reports</h1>
        <p className="text-sm text-blood-muted">Which hospitals you supply blood to most.</p>
      </div>

      {/* CHANGED: numbers come from the API */}
      <div className="grid gap-4 sm:grid-cols-3">
        <BloodBankSummaryCard label="Units supplied" value={stats.unitsSupplied} hint="To hospitals" icon={Droplets} />
        <BloodBankSummaryCard label="Requests served" value={stats.requestsServed} hint="Delivered" icon={ClipboardCheck} />
        <BloodBankSummaryCard label="Partner hospitals" value={stats.partnerHospitals} hint="2+ deliveries" icon={Hospital} />
      </div>

      {/* CHANGED: loading / error / empty states */}
      {isLoading ? (
        <p className="text-sm text-blood-muted">Loading reports...</p>
      ) : isError ? (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{isError}</p>
      ) : topHospitals.length === 0 ? (
        <BloodBankEmptyState title="No deliveries yet" message="Reports appear after you mark a blood request as delivered." />
      ) : (
        <>
          <TopHospitalsTable supplies={topHospitals} />
          {partners.length > 0 && <PartnerHospitalsList partners={partners} />}
        </>
      )}
    </div>
  )
}

export default BloodReports
