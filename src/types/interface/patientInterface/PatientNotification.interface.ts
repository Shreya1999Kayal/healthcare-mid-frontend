import type { PatientNotification, PatientNotificationFilter } from "../../type/patientType/PatientDashboard.type"

// CHANGED: new file, Notifications state (everything in Redux, no useState)
export interface PatientNotificationState {
  notifications: PatientNotification[]
  unreadCount: number // bell badge
  filter: PatientNotificationFilter
  isLoading: boolean
  error: string | null
}
