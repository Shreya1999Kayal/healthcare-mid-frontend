export type FollowUpStatus = "due" | "reminded" | "done"
export type FollowUpFilter = "today" | "week" | "overdue" | "all" | "done"

export type DoctorFollowUp = {
  id: string
  patientId: string
  patient: string
  chamberId: string
  chamberName: string // CHANGED: comes from the API (no mock chamber list)
  dueDate: string // yyyy-mm-dd
  reason: string
  lastVisit: string // yyyy-mm-dd // CHANGED
  status: FollowUpStatus
}
