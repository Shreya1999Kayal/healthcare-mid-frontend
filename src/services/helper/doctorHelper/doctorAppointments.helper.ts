import { ALL_CHAMBERS } from "../../../constants/doctorConstants/doctorDashboard.constants"
import { ALL_STATUSES, appointmentActions } from "../../../constants/doctorConstants/doctorAppointments.constants"
import { getTodayIso } from "./doctorSchedule.helper"
import type { AppointmentDay } from "../../../types/type/doctorType/DoctorDashboard.type"
import type {
  AppointmentStatusFilter,
  DoctorApiAppointment,
} from "../../../types/type/doctorType/DoctorAppointments.type"

export const getAppointmentDay = (date: string): AppointmentDay => {
  const today = getTodayIso()
  if (date === today) return "today"
  return date > today ? "upcoming" : "past"
}

// Chamber from the topbar, then day tab, status, and patient name or email
export const filterAppointments = (
  appointments: DoctorApiAppointment[],
  chamberId: string,
  day: AppointmentDay,
  status: AppointmentStatusFilter,
  query: string,
) => {
  const term = query.trim().toLowerCase()

  return appointments.filter((appointment) => {
    const patientName = appointment.patient?.name.toLowerCase() ?? ""
    const email = appointment.patient?.email.toLowerCase() ?? ""
    const chamberOk = chamberId === ALL_CHAMBERS || appointment.chamber?.id === chamberId

    return (
      chamberOk &&
      getAppointmentDay(appointment.date) === day &&
      (status === ALL_STATUSES || appointment.status === status) &&
      (!term || patientName.includes(term) || email.includes(term))
    )
  })
}

// "Mark completed" only once the visit day has come
export const getAppointmentActions = (appointment: DoctorApiAppointment) => {
  const actions = appointmentActions[appointment.status] ?? []
  if (appointment.status !== "confirmed") return actions
  return getAppointmentDay(appointment.date) === "upcoming" ? actions.filter((action) => action.next !== "completed") : actions
}
