import type { StatusStyle } from "../../types/type/doctorType/DoctorDashboard.type"
import type { DoctorTabOption } from "../../types/type/doctorType/DoctorAppointments.type"
import type { FollowUpFilter, FollowUpStatus } from "../../types/type/doctorType/DoctorFollowUps.type"

export const followUpTabs: DoctorTabOption<FollowUpFilter>[] = [
  { id: "today", label: "Due today" },
  { id: "week", label: "This week" },
  { id: "overdue", label: "Overdue" },
  { id: "all", label: "All open" },
  { id: "done", label: "Done" },
]

export const followUpStatusStyles: Record<FollowUpStatus, StatusStyle> = {
  due: { label: "Due", className: "bg-amber-50 text-amber-700" },
  reminded: { label: "Reminder sent", className: "bg-sky-50 text-sky-700" },
  done: { label: "Done", className: "bg-emerald-50 text-emerald-700" },
}

// CHANGED: mock doctorFollowUps removed, follow-ups come from the API
