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

// CHANGED: "9:30 AM" -> 570
const slotToMinutes = (label: string) => {
  const [clock, period] = label.split(" ")
  const [hours, minutes] = clock.split(":").map(Number)
  return ((hours % 12) + (period === "PM" ? 12 : 0)) * 60 + minutes
}

// CHANGED: true once the slot time has come
export const isSlotPassed = (date: string, time: string) => {
  const today = getTodayIso()
  if (date !== today) return date < today
  const now = new Date()
  return slotToMinutes(time) <= now.getHours() * 60 + now.getMinutes()
}

// CHANGED: "Mark completed" only for past visits, "No-show" only after the slot time
export const getAppointmentActions = (appointment: DoctorApiAppointment) => {
  const actions = appointmentActions[appointment.status] ?? []

  return actions.filter((action) => {
    if (action.next === "completed") return getAppointmentDay(appointment.date) === "past"
    if (action.next === "no-show") return isSlotPassed(appointment.date, appointment.time)
    return true
  })
}
