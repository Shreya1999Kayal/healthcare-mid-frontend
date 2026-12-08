import type { HospitalNotification } from "../../type/hospitalType/HospitalDashboard.type"
import type { HospitalNotificationFilter } from "../../type/hospitalType/HospitalNotification.type" // CHANGED

export interface HospitalNotificationItemProps {
  notification: HospitalNotification
  hospitalId: string
  onMarkRead: (notificationId: string) => void
}

// CHANGED: new, Notifications state (everything in Redux, no useState)
export interface HospitalNotificationState {
  notifications: HospitalNotification[]
  unreadCount: number // bell badge
  filter: HospitalNotificationFilter
  isLoading: boolean
  isError: string | null
}
