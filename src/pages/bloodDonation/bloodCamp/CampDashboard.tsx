import { useEffect } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { CalendarDays, Droplets, PackageCheck, Star, Tent, Users } from "lucide-react"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { getCampDashboardThunk } from "../../../store/slice/campDashboard.slice"
import "../../../services/helper/blood/campHelper/campChart.helper" // CHANGED: registers Chart.js parts once
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { bloodBankPath } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import BloodBankSummaryCard from "../../../components/bloodDonation/bloodBank/BloodBankSummaryCard"
import BloodBankRecentNotifications from "../../../components/bloodDonation/bloodBank/BloodBankRecentNotifications"
import CampBloodGroupChart from "../../../components/bloodDonation/bloodCamp/CampBloodGroupChart"
import CampDonorStatusChart from "../../../components/bloodDonation/bloodCamp/CampDonorStatusChart"
import CampMonthlyChart from "../../../components/bloodDonation/bloodCamp/CampMonthlyChart"
import CampDashboardCampList from "../../../components/bloodDonation/bloodCamp/CampDashboardCampList"
import CampDashboardHandovers from "../../../components/bloodDonation/bloodCamp/CampDashboardHandovers"

// CHANGED: new camp section - Dashboard on real data + Chart.js (was the blood bank dashboard with cards hidden)
const CampDashboard = () => {
  const dispatch = useAppDispatch()
  const { bank, notifications } = useOutletContext<BloodBankOutletContext>()
  const {
    stats,
    todayCamps,
    upcomingCamps,
    donorStatus,
    unitsByGroup,
    monthLabels,
    monthlyUnits,
    monthlyCamps,
    recentHandovers,
    isLoading,
    isError,
  } = useAppSelector((state) => state.campDashboard)

  // CHANGED: load on page open, and again when a live notification arrives
  // (BloodBankLayout already listens to the socket and adds it to notifications, so no second listener here)
  useEffect(() => {
    dispatch(getCampDashboardThunk())
  }, [dispatch, notifications.length])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Welcome, {bank.name}</h1>
        <p className="text-sm text-blood-muted">Your camps, donors and collections at a glance.</p>
      </div>

      {isError && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{isError}</p>}

      {/* CHANGED: stat cards, each opens its sidebar section */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to={bloodBankPath("camps", bank.id)} className="no-underline">
          <BloodBankSummaryCard label="Upcoming camps" value={stats.upcomingCamps} hint={`${stats.todayCamps} today`} icon={Tent} />
        </Link>
        <Link to={bloodBankPath("donors", bank.id)} className="no-underline">
          <BloodBankSummaryCard
            label="Registered donors"
            value={stats.totalDonors}
            hint={`${stats.donated} donated · ${stats.deferred} deferred`}
            icon={Users}
          />
        </Link>
        <Link to={bloodBankPath("collections", bank.id)} className="no-underline">
          <BloodBankSummaryCard
            label="Units collected"
            value={stats.totalUnits}
            hint={`${stats.pendingHandovers} handover waiting`}
            icon={stats.pendingHandovers > 0 ? PackageCheck : Droplets}
          />
        </Link>
        <Link to={bloodBankPath("reviews", bank.id)} className="no-underline">
          <BloodBankSummaryCard
            label="Average rating"
            value={stats.totalReviews > 0 ? `${stats.avgRating} / 5` : "-"}
            hint={`${stats.totalReviews} approved reviews`}
            icon={Star}
          />
        </Link>
      </div>

      {isLoading && <p className="text-sm text-blood-muted">Loading dashboard...</p>}

      {/* CHANGED: Chart.js charts, 2 columns on desktop */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className={bloodBankCardClass}>
          <h2 className="mb-4 text-lg font-bold text-blood-navy">Units by blood group</h2>
          <CampBloodGroupChart unitsByGroup={unitsByGroup} />
        </section>
        <section className={bloodBankCardClass}>
          <h2 className="mb-4 text-lg font-bold text-blood-navy">Donor status</h2>
          <CampDonorStatusChart donorStatus={donorStatus} />
        </section>
        <section className={bloodBankCardClass}>
          <h2 className="mb-4 text-lg font-bold text-blood-navy">Units collected (last 6 months)</h2>
          <CampMonthlyChart labels={monthLabels} values={monthlyUnits} label="Units" type="line" />
        </section>
        <section className={bloodBankCardClass}>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-blood-navy">
            <CalendarDays size={18} /> Camps per month
          </h2>
          <CampMonthlyChart labels={monthLabels} values={monthlyCamps} label="Camps" type="bar" />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CampDashboardCampList title="Today's camps" camps={todayCamps} emptyText="No camps today." bankId={bank.id} />
        <CampDashboardCampList title="Upcoming camps" camps={upcomingCamps} emptyText="No upcoming camps yet." bankId={bank.id} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CampDashboardHandovers handovers={recentHandovers} bankId={bank.id} />
        <BloodBankRecentNotifications notifications={notifications} bankId={bank.id} />
      </div>
    </div>
  )
}

export default CampDashboard
