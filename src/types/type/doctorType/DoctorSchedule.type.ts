export type WeekDay = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun"

// Times are "HH:mm" (24 hours), dates are "yyyy-mm-dd"
export type ChamberSchedule = {
  chamberId: string
  days: WeekDay[]
  start: string
  end: string
  slotMinutes: number
}

export type DoctorLeave = {
  id: string
  chamberId: string // "all" = every chamber
  from: string
  to: string
  reason: string
}

export type LeaveFormValues = Omit<DoctorLeave, "id">

// CHANGED: POST /schedule/leaves body (cancelBookings only after the doctor says yes)
export type LeaveRequest = LeaveFormValues & { cancelBookings?: boolean }

// One-day change of hours at one chamber
export type SpecialSchedule = {
  id: string
  chamberId: string
  date: string
  start: string
  end: string
  note: string
}

export type SpecialFormValues = Omit<SpecialSchedule, "id" | "chamberId">

export type PreviewSlot = {
  time: string // "9:30 AM"
  booked: boolean
}

// CHANGED: "paused" added (backend sends it when the chamber is not taking bookings)
export type SlotPreviewResult = {
  status: "open" | "leave" | "closed" | "paused"
  label: string
  hours: string
  slots: PreviewSlot[]
}

// CHANGED: PUT /schedule/:chamberId body (chamberId goes in the URL)
export type ScheduleRequest = Omit<ChamberSchedule, "chamberId">

// CHANGED: POST /schedule/specials body
export type SpecialRequest = Omit<SpecialSchedule, "id">

// CHANGED: thunk payloads
export type ScheduleSavePayload = {
  chamberId: string
  data: ScheduleRequest
}

export type SlotQuery = {
  chamberId: string
  date: string
}

// CHANGED: one field change in each form (form lives in Redux, no useState)
export type ScheduleFieldPayload = {
  name: "start" | "end" | "slotMinutes"
  value: string | number
}

export type LeaveFieldPayload = {
  name: keyof LeaveFormValues
  value: string
}

export type SpecialFieldPayload = {
  name: keyof SpecialFormValues
  value: string
}
