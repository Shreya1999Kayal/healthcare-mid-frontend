import { formatIsoDate } from "./doctorDashboard.helper"
import { ALL_CHAMBERS } from "../../../constants/doctorConstants/doctorDashboard.constants"
import type { AppointmentStatus, DoctorAppointment } from "../../../types/type/doctorType/DoctorDashboard.type"
import type { ChamberSchedule, DoctorLeave, SlotPreviewResult, SpecialSchedule, WeekDay } from "../../../types/type/doctorType/DoctorSchedule.type"
import type { ApiResponse } from "../../../types/interface/auth.interface" // CHANGED
import type { LeaveFormValues, ScheduleRequest, SpecialFormValues } from "../../../types/type/doctorType/DoctorSchedule.type" // CHANGED

const dayNames: WeekDay[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const freeStatuses: AppointmentStatus[] = ["cancelled", "rejected"] // these do not hold a slot

// "09:30" -> 570
export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

// 570 -> "9:30 AM" (same format as appointment times)
export const formatMinutes = (total: number) => {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  const hour = hours % 12 || 12
  return `${hour}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`
}

export const formatTimeRange = (start: string, end: string) =>
  `${formatMinutes(toMinutes(start))} - ${formatMinutes(toMinutes(end))}`

export const formatDateRange = (from: string, to: string) =>
  from === to ? formatIsoDate(from) : `${formatIsoDate(from)} to ${formatIsoDate(to)}`

export const getWeekDay = (iso: string) => dayNames[new Date(`${iso}T00:00:00`).getDay()]

// Start time of every slot that fully fits before the end time
export const buildSlots = (start: string, end: string, slotMinutes: number) => {
  const slots: string[] = []
  for (let time = toMinutes(start); time + slotMinutes <= toMinutes(end); time += slotMinutes) {
    slots.push(formatMinutes(time))
  }
  return slots
}

export const findLeave = (leaves: DoctorLeave[], chamberId: string, date: string) =>
  leaves.find(
    (leave) => (leave.chamberId === ALL_CHAMBERS || leave.chamberId === chamberId) && date >= leave.from && date <= leave.to,
  )

// Leave first, then a special schedule, then the normal weekly days
export const getSlotPreview = (
  schedule: ChamberSchedule,
  leaves: DoctorLeave[],
  specials: SpecialSchedule[],
  appointments: DoctorAppointment[],
  date: string,
): SlotPreviewResult => {
  const leave = findLeave(leaves, schedule.chamberId, date)
  if (leave) return { status: "leave", label: `On leave: ${leave.reason}`, hours: "", slots: [] }

  const special = specials.find((item) => item.chamberId === schedule.chamberId && item.date === date)
  const hours = special ?? (schedule.days.includes(getWeekDay(date)) ? schedule : undefined)
  if (!hours) return { status: "closed", label: "No chamber on this day", hours: "", slots: [] }

  const booked = new Set(
    appointments
      .filter(
        (appointment) =>
          appointment.chamberId === schedule.chamberId &&
          appointment.date === formatIsoDate(date) &&
          !freeStatuses.includes(appointment.status),
      )
      .map((appointment) => appointment.time),
  )

  return {
    status: "open",
    label: special ? `Special hours: ${special.note}` : "Regular hours",
    hours: formatTimeRange(hours.start, hours.end),
    slots: buildSlots(hours.start, hours.end, schedule.slotMinutes).map((time) => ({ time, booked: booked.has(time) })),
  }
}

// ================= API ================= // CHANGED

// Today as "yyyy-mm-dd" (real date, not the mock DOCTOR_TODAY)
export const getTodayIso = () => {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, "0")
  const day = String(today.getDate()).padStart(2, "0")
  return `${today.getFullYear()}-${month}-${day}`
}

// GET /schedule -> { schedule (null = not set yet), leaves, specials }
export const getScheduleDataFromResponse = (response: ApiResponse) => {
  const data = response.data as { schedule: ChamberSchedule | null; leaves: DoctorLeave[]; specials: SpecialSchedule[] }
  return {
    schedule: data.schedule ?? null,
    leaves: data.leaves ?? [],
    specials: data.specials ?? [],
  }
}

export const getSavedScheduleFromResponse = (response: ApiResponse) => {
  const data = response.data as { schedule: ChamberSchedule }
  return data.schedule
}

export const getLeaveFromResponse = (response: ApiResponse) => {
  const data = response.data as { leave: DoctorLeave }
  return data.leave
}

export const getSpecialFromResponse = (response: ApiResponse) => {
  const data = response.data as { special: SpecialSchedule }
  return data.special
}

// GET /slots -> { date, status, label, hours, slots }
export const getSlotsFromResponse = (response: ApiResponse): SlotPreviewResult => {
  const data = response.data as SlotPreviewResult
  return { status: data.status, label: data.label, hours: data.hours, slots: data.slots ?? [] }
}

// DELETE leave / special -> { id }
export const getDeletedScheduleItemId = (response: ApiResponse) => {
  const data = response.data as { id: string }
  return data.id
}

// ================= FORM CHECKS ================= // CHANGED: moved here from the components (same messages as backend)

export const getScheduleFormError = (form: ScheduleRequest) => {
  if (form.days.length === 0) return "Pick at least one day."
  if (!form.start || !form.end) return "Start and end time are required."
  if (toMinutes(form.end) - toMinutes(form.start) < form.slotMinutes) {
    return "End time must be at least one slot after the start time."
  }
  return ""
}

export const getLeaveFormError = (form: LeaveFormValues) => {
  if (!form.from || !form.to || !form.reason.trim()) return "Please fill all leave fields."
  if (form.from < getTodayIso()) return "From date can't be in the past."
  if (form.to < form.from) return "End date can't be before the start date."
  return ""
}

// CHANGED: + schedule, to compare with the saved weekly hours (null = not set yet)
export const getSpecialFormError = (form: SpecialFormValues, schedule: ChamberSchedule | null) => {
  if (!form.date || !form.start || !form.end || !form.note.trim()) return "Please fill all special day fields."
  if (form.date < getTodayIso()) return "Date can't be in the past."
  if (toMinutes(form.end) <= toMinutes(form.start)) return "End time must be after the start time."

  // CHANGED: same check as the backend, so the doctor sees the message without an API call
  const weekDay = getWeekDay(form.date)
  if (schedule && schedule.days.includes(weekDay) && schedule.start === form.start && schedule.end === form.end) {
    return `These are already your regular hours on ${weekDay} (${formatTimeRange(form.start, form.end)}). Choose different hours.`
  }
  return ""
}
