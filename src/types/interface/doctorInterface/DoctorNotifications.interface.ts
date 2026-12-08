import type { DoctorNotification } from "../../type/doctorType/DoctorDashboard.type"
import type { NotificationReadFilter, NotificationTypeFilter } from "../../type/doctorType/DoctorNotifications.type" // CHANGED

export interface NotificationItemProps {
  notification: DoctorNotification
  doctorId: string
  onMarkRead: (notificationId: string) => void
}

// CHANGED: new, Notifications state (Redux, no useState)
export interface DoctorNotificationState {
  notifications: DoctorNotification[]
  unreadCount: number // bell badge
  readFilter: NotificationReadFilter
  typeFilter: NotificationTypeFilter
  isLoading: boolean
  isError: string | null
}