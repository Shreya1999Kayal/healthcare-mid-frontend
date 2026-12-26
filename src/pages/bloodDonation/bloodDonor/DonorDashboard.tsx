import { useEffect } from "react"
import { CalendarDays, Droplet, HeartHandshake, Users } from "lucide-react"
import { useOutletContext } from "react-router-dom"
import type { DonorOutletContext } from "../../../types/interface/blood/donorInterface/DonorDashboard.interface"
import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { getDonorDashboardThunk } from "../../../store/slice/donorDashboard.slice"
import DonorSummaryCard from "../../../components/bloodDonation/bloodDonor/DonorSummaryCard"
import EligibilityCard from "../../../components/bloodDonation/bloodDonor/EligibilityCard"
import RecentDonations from "../../../components/bloodDonation/bloodDonor/RecentDonations"
import DonorMonthlyChart from "../../../components/bloodDonation/bloodDonor/DonorMonthlyChart"
import { formatDonorDate } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
const DonorDashboard = () => {
 const { donor } = useOutletContext<DonorOutletContext>()
 const dispatch = useAppDispatch()
 const { data, isLoading, error } = useAppSelector((state) => state.donorDashboard)
 useEffect(() => { void dispatch(getDonorDashboardThunk()) }, [dispatch])
 if (isLoading && !data) return <p className={donorCardClass}>Loading donor dashboard…</p>
 if (error || !data) return <div className={donorCardClass} role="alert"><p>{error || "Dashboard unavailable."}</p><button onClick={() => void dispatch(getDonorDashboardThunk())}>Try again</button></div>
 return <div className="flex flex-col gap-6">
  <div><h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Welcome, {donor.name}</h1><p className="text-sm text-blood-muted">Thank you for giving blood. Here is what your donations did.</p></div>
  <EligibilityCard eligibility={data.eligibility}/>
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
   <DonorSummaryCard label="Blood group" value={donor.bloodGroup} hint="From your verification" icon={Droplet}/>
   <DonorSummaryCard label="Donations" value={data.summary.totalDonations} hint="Times you gave blood" icon={HeartHandshake}/>
   <DonorSummaryCard label="Patients helped" value={data.summary.patientsHelped} hint="Received your blood" icon={Users}/>
   <DonorSummaryCard label="Last donated" value={data.summary.lastDonationDate ? formatDonorDate(data.summary.lastDonationDate) : "—"} hint={data.eligibility.eligible ? "Eligible now" : "Not eligible yet"} icon={CalendarDays}/>
  </div>
  <section className={donorCardClass}><h2 className="mb-4 text-lg font-bold text-blood-navy">Donations over the last six months</h2><DonorMonthlyChart labels={data.monthLabels} values={data.monthlyDonations}/></section>
  <RecentDonations records={data.recentDonations} donorId={donor.id}/>
 </div>
}
export default DonorDashboard
