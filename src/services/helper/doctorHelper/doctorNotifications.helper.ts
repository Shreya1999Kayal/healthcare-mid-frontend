import { ALL_TYPES } from "../../../constants/doctorConstants/doctorNotifications.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface" // CHANGED
import type { DoctorNotification, DoctorNotificationType } from "../../../types/type/doctorType/DoctorDashboard.type" // CHANGED: + DoctorNotificationType
import type { NotificationReadFilter, NotificationTypeFilter } from "../../../types/type/doctorType/DoctorNotifications.type"

export const filterNotifications = (
  notifications: DoctorNotification[],
  readFilter: NotificationReadFilter,
  typeFilter: NotificationTypeFilter,
) =>
  notifications.filter((notification) => {
    // CHANGED: each tab has its own check
    if (readFilter === "unread" && notification.isRead) return false
    if (readFilter === "read" && !notification.isRead) return false
    return typeFilter === ALL_TYPES || notification.type === typeFilter
  })

// CHANGED: API -> list
export const getDoctorNotificationsFromResponse = (response: ApiResponse) => {
  const data = response.data as { notifications: DoctorNotification[] }
  return data.notifications
}

// CHANGED: API -> unread count
export const getDoctorUnreadCountFromResponse = (response: ApiResponse) => {
  const data = response.data as { count: number }
  return data.count
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// CHANGED: createdAt -> "Just now" / "5 min ago" / "3 hours ago" / "21 Nov 2026" (same as hospital)
export const formatDoctorNotificationTime = (createdAt: string) => {
  const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`
  const [year, month, day] = createdAt.slice(0, 10).split("-")
  return `${day} ${months[Number(month) - 1]} ${year}`
}

// CHANGED: socket can send any Seva type -> keep only the doctor types (anything else shows as "system")
export const toDoctorNotificationType = (type: string): DoctorNotificationType => {
  // CHANGED: + review, otherwise it shows as "Account"
  if (type === "appointment" || type === "cancellation" || type === "reschedule" || type === "review") {
    return type
  }
  return "system"
}
