import { useEffect, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { Search } from "lucide-react"
import AppointmentsTable from "../../components/doctor/AppointmentsTable"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import DoctorTabs from "../../components/doctor/DoctorTabs"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { ALL_CHAMBERS, appointmentStatusStyles, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { ALL_STATUSES, appointmentTabs, doctorApiStatuses } from "../../constants/doctorConstants/doctorAppointments.constants"
import { filterAppointments, getAppointmentDay } from "../../services/helper/doctorHelper/doctorAppointments.helper"
import {
  getDoctorAppointmentsThunk,
  updateDoctorAppointmentStatusThunk,
} from "../../store/slice/doctorAppointment.slice"
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import type { AppointmentDay } from "../../types/type/doctorType/DoctorDashboard.type"
import type {
  AppointmentStatusFilter,
  DoctorApiStatus,
  DoctorAppointmentStatusPayload,
} from "../../types/type/doctorType/DoctorAppointments.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const DoctorAppointments = () => {
  const { chamberId } = useOutletContext<DoctorOutletContext>()
  const dispatch = useAppDispatch()
  const { appointments, isLoading, updatingId, error } = useAppSelector((state) => state.doctorAppointment)

  const [day, setDay] = useState<AppointmentDay>("today")
  const [status, setStatus] = useState<AppointmentStatusFilter>(ALL_STATUSES)
  const [query, setQuery] = useState("")

  useEffect(() => {
    dispatch(getDoctorAppointmentsThunk())
  }, [dispatch])

  // only the chamber picked in the topbar
  const chamberAppointments = appointments.filter(
    (appointment) => chamberId === ALL_CHAMBERS || appointment.chamber?.id === chamberId,
  )
  const visibleAppointments = filterAppointments(appointments, chamberId, day, status, query)

  const tabs = appointmentTabs.map((tab) => ({
    ...tab,
    count: chamberAppointments.filter((appointment) => getAppointmentDay(appointment.date) === tab.id).length,
  }))
  const requests = chamberAppointments.filter((appointment) => appointment.status === "pending").length

  const changeStatus = async (appointmentId: string, next: DoctorApiStatus) => { // CHANGED: async, waits for the answer
    if (next === "pending") return
    // CHANGED: cancel refunds a paid booking and can't be undone, so ask first
    if (next === "cancelled" && !(await confirmAction("Cancel this appointment? A paid booking will be refunded and it can't be undone."))) return // CHANGED: themed dialog
    if (next === "no-show" && !(await confirmAction("Mark this patient as no-show? There is no refund and it can't be undone."))) return // CHANGED: themed dialog
    const data: DoctorAppointmentStatusPayload = { status: next }
    dispatch(updateDoctorAppointmentStatusThunk({ id: appointmentId, data }))
  }

  const hasFilters = status !== ALL_STATUSES || query !== ""
  const clearFilters = () => {
    setStatus(ALL_STATUSES)
    setQuery("")
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Appointments</h1>
        <p className="text-sm text-doctor-muted">
          {requests} {requests === 1 ? "request needs" : "requests need"} your answer
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <DoctorTabs options={tabs} value={day} onChange={setDay} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-doctor-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search patient name or email"
              aria-label="Search patient name or email"
              className={`${doctorFieldClass} w-full pl-9 sm:w-64`}
            />
          </label>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as AppointmentStatusFilter)}
            aria-label="Filter by status"
            className={doctorFieldClass}
          >
            <option value={ALL_STATUSES}>All statuses</option>
            {doctorApiStatuses.map((item) => (
              <option key={item} value={item}>
                {appointmentStatusStyles[item].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-doctor-muted">Loading appointments...</p>
      ) : (
        <>
          <p className="text-sm font-medium text-doctor-muted" aria-live="polite">
            {visibleAppointments.length} {visibleAppointments.length === 1 ? "appointment" : "appointments"}
          </p>

          {visibleAppointments.length > 0 ? (
            <AppointmentsTable
              appointments={visibleAppointments}
              updatingId={updatingId}
              onStatusChange={changeStatus}
            />
          ) : (
            <DoctorEmptyState
              title="No appointments found"
              message="Try another tab, status or patient name."
              actionLabel={hasFilters ? "Clear filters" : undefined}
              onAction={clearFilters}
            />
          )}
        </>
      )}
    </div>
  )
}

export default DoctorAppointments