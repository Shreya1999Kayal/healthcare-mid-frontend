import { useEffect } from "react"
import { Activity, Ambulance, BedDouble, CalendarCheck, Siren } from "lucide-react" // CHANGED: + Siren
import { Link, useOutletContext } from "react-router-dom"
import AmbulanceStatusList from "../../components/hospital/AmbulanceStatusList"
import BedAvailability from "../../components/hospital/BedAvailability"
import HospitalRecentNotifications from "../../components/hospital/HospitalRecentNotifications"
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import TodayHospitalAppointments from "../../components/hospital/TodayHospitalAppointments"
// CHANGED: mock hospitalBeds / hospitalAmbulances / hospitalTodayAppointments import removed
import {
  getActiveEmergencyCount,
  getAmbulanceCounts,
  getBedCounts,
  getTodayAppointments,
  hospitalPath,
} from "../../services/helper/hospitalHelper/hospitalDashboard.helper" // CHANGED: count helpers
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getHospitalNotificationsThunk } from "../../store/slice/hospitalNotification.slice"
import { getAmbulancesThunk, getEmergencyCasesThunk, getWardsThunk } from "../../store/slice/hospital.slice" // CHANGED: existing thunks
import { getHospitalAppointmentsThunk } from "../../store/slice/hospitalAppointment.slice" // CHANGED: existing thunk
import type { HospitalOutletContext } from "../../types/interface/hospitalInterface/HospitalDashboard.interface"

const quickLinks = [
  { label: "Update beds", section: "beds" },
  { label: "Ambulances", section: "ambulances" },
  { label: "Emergency", section: "emergency" }, // CHANGED: new quick link
  { label: "Appointments", section: "appointments" },
]

const HospitalDashboard = () => {
  const { hospital } = useOutletContext<HospitalOutletContext>()
  const dispatch = useAppDispatch()
  const { notifications } = useAppSelector((state) => state.hospitalNotification)
  const { wards, ambulances, emergencyCases, isError } = useAppSelector((state) => state.hospital) // CHANGED: real lists
  const { appointments } = useAppSelector((state) => state.hospitalAppointment) // CHANGED: real bookings

  // CHANGED: load everything the dashboard counts from
  useEffect(() => {
    dispatch(getHospitalNotificationsThunk())
    dispatch(getWardsThunk())
    dispatch(getAmbulancesThunk())
    dispatch(getEmergencyCasesThunk())
    dispatch(getHospitalAppointmentsThunk())
  }, [dispatch])

  // CHANGED: counts from the API data (was mock reduce / filter)
  const { totalBeds, freeBeds, icuTotal, icuFree } = getBedCounts(wards)
  const ambulanceCount = getAmbulanceCounts(ambulances)
  const activeEmergencies = getActiveEmergencyCount(emergencyCases)
  const todayAppointments = getTodayAppointments(appointments)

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
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Welcome, {hospital.name}</h1>
          <p className="text-sm text-hospital-muted">{todayLabel}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickLinks.map((link) => (
            <Link
              key={link.section}
              to={hospitalPath(link.section, hospital.id)}
              className="rounded-md border border-hospital-primary bg-white px-4 py-2 text-xs font-semibold text-hospital-primary-dark no-underline hover:bg-hospital-bg-soft"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* CHANGED: show API error if any list failed */}
      {isError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600" role="alert">
          {isError}
        </p>
      )}

      {/* CHANGED: 5 cards (+ Active emergencies) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <HospitalSummaryCard label="Beds available" value={`${freeBeds}/${totalBeds}`} hint="All wards" icon={BedDouble} />
        <HospitalSummaryCard label="ICU beds free" value={icuFree} hint={`Out of ${icuTotal}`} icon={Activity} />
        <HospitalSummaryCard label="Today's appointments" value={todayAppointments.length} hint="Not counting cancelled" icon={CalendarCheck} />
        <HospitalSummaryCard
          label="Ambulances free"
          value={`${ambulanceCount.free}/${ambulanceCount.total}`}
          hint="Ready to go"
          icon={Ambulance}
        />
        <HospitalSummaryCard label="Active emergencies" value={activeEmergencies} hint="Open cases" icon={Siren} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TodayHospitalAppointments appointments={todayAppointments} /> {/* CHANGED: real list */}
        </div>
        <BedAvailability beds={wards} /> {/* CHANGED: real wards */}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AmbulanceStatusList ambulances={ambulances} /> {/* CHANGED: real ambulances */}
        <HospitalRecentNotifications notifications={notifications.slice(0, 4)} hospitalId={hospital.id} />
      </div>
    </div>
  )
}

export default HospitalDashboard
