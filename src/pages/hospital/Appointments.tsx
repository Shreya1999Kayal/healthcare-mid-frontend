import { useEffect } from "react" // CHANGED: no useState, everything is in Redux
import { CalendarCheck, CircleCheck, CircleX, Clock, Search } from "lucide-react"
import HospitalAppointmentsTable from "../../components/hospital/HospitalAppointmentsTable" // CHANGED: read-only table
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import {
  hospitalAppointmentStatusStyles,
  hospitalCardClass,
  hospitalFieldClass,
} from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { appointmentDayTabs, hospitalApiStatusOptions } from "../../constants/hospitalConstants/hospitalAppointment.constants" // CHANGED: mock hospitalBookings removed
import { ALL_OPTION } from "../../constants/hospitalConstants/hospitalDoctor.constants"
import { filterHospitalAppointments, getAppointmentDay } from "../../services/helper/hospitalHelper/hospitalAppointment.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getHospitalAppointmentsThunk,
  setAppointmentDoctor,
  setAppointmentSearch,
  setAppointmentStatus,
  setAppointmentTab,
} from "../../store/slice/hospitalAppointment.slice" // CHANGED
import { getHospitalDoctorsThunk } from "../../store/slice/hospitalDoctor.slice" // CHANGED: doctor dropdown
import type { HospitalApiStatus } from "../../types/type/hospitalType/HospitalAppointment.type"

const Appointments = () => {
  const dispatch = useAppDispatch()
  const { appointments, isLoading, isError, tab, search, doctorFilter, statusFilter } = useAppSelector(
    (state) => state.hospitalAppointment,
  ) // CHANGED: real bookings from the API
  const { hospitalDoctors } = useAppSelector((state) => state.hospitalDoctor) // CHANGED

  // CHANGED: load bookings + my doctors when the page opens
  useEffect(() => {
    dispatch(getHospitalAppointmentsThunk())
    dispatch(getHospitalDoctorsThunk())
  }, [dispatch])

  // Past tab shows the latest first (API sends earliest first)
  const filtered = filterHospitalAppointments(appointments, tab, search, doctorFilter, statusFilter)
  const shownAppointments = tab === "past" ? [...filtered].reverse() : filtered

  // CHANGED: counts from the real list
  const todayList = appointments.filter((item) => getAppointmentDay(item.date) === "today")
  const countToday = (value: HospitalApiStatus) => todayList.filter((item) => item.status === value).length
  const pendingCount = appointments.filter((item) => item.status === "pending" && getAppointmentDay(item.date) !== "past").length
  const countInTab = (value: string) => appointments.filter((item) => getAppointmentDay(item.date) === value).length

  return (
    <div className="flex flex-col gap-6">
      {/* CHANGED: "Book walk-in" removed - bookings come only from patients */}
      <div>
        <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Appointments</h1>
        <p className="text-sm text-hospital-muted">Patient bookings for your doctors at this hospital.</p>
      </div>

      {isError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600" role="alert">
          {isError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HospitalSummaryCard label="Today's appointments" value={todayList.length} hint="All statuses" icon={CalendarCheck} />
        <HospitalSummaryCard label="Waiting for doctor" value={pendingCount} hint="Pending bookings" icon={Clock} />
        <HospitalSummaryCard label="Completed today" value={countToday("completed")} hint="Visits done" icon={CircleCheck} />
        <HospitalSummaryCard label="Cancelled today" value={countToday("cancelled")} hint="By patient or doctor" icon={CircleX} />
      </div>

      <div className="flex flex-wrap gap-2">
        {appointmentDayTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setAppointmentTab(option.value))}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === option.value
                ? "bg-hospital-primary text-white"
                : "border border-hospital-border bg-white text-hospital-navy hover:bg-hospital-bg"
            }`}
          >
            {option.label} ({countInTab(option.value)})
          </button>
        ))}
      </div>

      <div className={`${hospitalCardClass} flex flex-wrap items-center gap-3`}>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
          <input
            value={search}
            onChange={(e) => dispatch(setAppointmentSearch(e.target.value))}
            placeholder="Search patient name or email"
            aria-label="Search appointments"
            className={`${hospitalFieldClass} w-full pl-9`}
          />
        </div>
        {/* CHANGED: doctor filter replaces department filter */}
        <select
          value={doctorFilter}
          onChange={(e) => dispatch(setAppointmentDoctor(e.target.value))}
          aria-label="Filter by doctor"
          className={hospitalFieldClass}
        >
          <option value={ALL_OPTION}>All doctors</option>
          {hospitalDoctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => dispatch(setAppointmentStatus(e.target.value))}
          aria-label="Filter by status"
          className={hospitalFieldClass}
        >
          <option value={ALL_OPTION}>All statuses</option>
          {hospitalApiStatusOptions.map((option) => (
            <option key={option} value={option}>
              {hospitalAppointmentStatusStyles[option].label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading appointments...</p>
      ) : shownAppointments.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No appointments here.</p>
      ) : (
        <HospitalAppointmentsTable appointments={shownAppointments} />
      )}
    </div>
  )
}

export default Appointments
