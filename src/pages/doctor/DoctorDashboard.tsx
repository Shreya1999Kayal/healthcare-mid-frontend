import { useEffect } from "react"
import { CalendarCheck, Star, Users, UserRoundCheck } from "lucide-react"
import { Link, useOutletContext } from "react-router-dom"
import NextAppointment from "../../components/doctor/NextAppointment"
import PatientsByChamber from "../../components/doctor/PatientsByChamber"
import RecentNotifications from "../../components/doctor/RecentNotifications"
import SummaryCard from "../../components/doctor/SummaryCard"
import TodayAppointments from "../../components/doctor/TodayAppointments"
import WeeklyChart from "../../components/doctor/WeeklyChart"
import { doctorPath } from "../../services/helper/doctorHelper/doctorDashboard.helper" // CHANGED: filterByChamber + mock imports removed
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getDoctorNotificationsThunk } from "../../store/slice/doctorNotification.slice"
import { getDoctorDashboardThunk } from "../../store/slice/doctorDashboard.slice" // CHANGED
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"

const quickLinks = [
  { label: "Open queue", section: "queue" },
  { label: "Write prescription", section: "prescriptions" },
  { label: "Edit schedule", section: "schedule" },
]

const DoctorDashboard = () => {
  const { doctor, chamberId } = useOutletContext<DoctorOutletContext>()
  const dispatch = useAppDispatch()
  const { notifications } = useAppSelector((state) => state.doctorNotification)
  // CHANGED: real dashboard data from Redux
  const { stats, todayAppointments, nextAppointment, patientsByChamber, weekly, isLoading, error } = useAppSelector(
    (state) => state.doctorDashboard,
  )

  useEffect(() => {
    dispatch(getDoctorNotificationsThunk())
  }, [dispatch])

  // CHANGED: load again whenever the topbar chamber changes
  useEffect(() => {
    dispatch(getDoctorDashboardThunk(chamberId))
  }, [dispatch, chamberId])

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Welcome back, {doctor.name}</h1>
          <p className="text-sm text-doctor-muted">{todayLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickLinks.map((link) => (
            <Link
              key={link.section}
              to={doctorPath(link.section, doctor.id)}
              className="rounded-md border border-doctor-primary bg-white px-4 py-2 text-xs font-semibold text-doctor-primary-dark no-underline hover:bg-doctor-bg-soft"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* CHANGED: loading / error message */}
      {isLoading && <p className="text-sm text-doctor-muted">Loading dashboard...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* CHANGED: all 4 cards from stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Today's appointments" value={stats.today} hint="Booked for today" icon={CalendarCheck} />
        <SummaryCard label="Patients waiting" value={stats.waiting} hint="Checked in, not seen yet" icon={UserRoundCheck} />
        <SummaryCard label="Total patients" value={stats.totalPatients} hint="Seen so far" icon={Users} />
        <SummaryCard label="Rating" value={stats.rating.toFixed(1)} hint={`${stats.reviewsCount} reviews`} icon={Star} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TodayAppointments appointments={todayAppointments} /> {/* CHANGED */}
        </div>
        <NextAppointment appointment={nextAppointment} /> {/* CHANGED */}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <PatientsByChamber chambers={patientsByChamber} /> {/* CHANGED: real counts */}
        <WeeklyChart data={weekly} /> {/* CHANGED: last 7 days from API */}
        <RecentNotifications notifications={notifications.slice(0, 4)} />
      </div>
    </div>
  )
}

export default DoctorDashboard