import type { ActionTone, AppointmentAction, AppointmentTab, DoctorApiStatus } from "../../types/type/doctorType/DoctorAppointments.type"

// Value of the status filter that shows every status
export const ALL_STATUSES = "all"

export const appointmentTabs: AppointmentTab[] = [
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
]

// Statuses a patient booking can have (same as the doctor appointments API)
export const doctorApiStatuses: DoctorApiStatus[] = ["pending", "confirmed", "completed", "cancelled", "no-show"] // CHANGED

// Buttons the API allows. Complete is hidden for a future visit in the helper.
export const appointmentActions: Record<DoctorApiStatus, AppointmentAction[]> = {
  pending: [
    { label: "Confirm", next: "confirmed", tone: "primary" },
    { label: "Cancel", next: "cancelled", tone: "danger" },
  ],
  confirmed: [
    { label: "Mark completed", next: "completed", tone: "primary" },
    { label: "No-show", next: "no-show", tone: "neutral" }, // CHANGED
    { label: "Cancel", next: "cancelled", tone: "danger" },
  ],
  completed: [],
  cancelled: [],
  "no-show": [], // CHANGED
}

export const actionToneClass: Record<ActionTone, string> = {
  primary: "bg-doctor-primary text-white hover:bg-doctor-primary-dark",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  neutral: "border border-doctor-border bg-white text-doctor-navy hover:bg-doctor-bg",
}