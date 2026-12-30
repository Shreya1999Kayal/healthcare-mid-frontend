import type { ApiResponse } from "../../../types/interface/auth.interface" // CHANGED
import type { HospitalNotification, HospitalNotificationType } from "../../../types/type/hospitalType/HospitalDashboard.type" // CHANGED: + HospitalNotificationType
import type { HospitalNotificationFilter } from "../../../types/type/hospitalType/HospitalNotification.type"

export const filterHospitalNotifications = (notifications: HospitalNotification[], filter: HospitalNotificationFilter) => {
  // CHANGED: each tab has its own check
  const list = notifications.filter((notification) => {
    if (filter === "unread") return !notification.isRead
    if (filter === "read") return notification.isRead
    return true
  })

  // CHANGED: unread emergencies go to the top, everything else keeps its order
  const pinned = list.filter((notification) => notification.type === "emergency" && !notification.isRead)
  const rest = list.filter((notification) => !(notification.type === "emergency" && !notification.isRead))
  return [...pinned, ...rest]
}

// Number shown on each tab
export const countNotifications = (notifications: HospitalNotification[], filter: HospitalNotificationFilter) =>
  filterHospitalNotifications(notifications, filter).length

// CHANGED: API -> list
export const getHospitalNotificationsFromResponse = (response: ApiResponse) => {
  const data = response.data as { notifications: HospitalNotification[] }
  return data.notifications
}

// CHANGED: API -> unread count
export const getHospitalUnreadCountFromResponse = (response: ApiResponse) => {
  const data = response.data as { count: number }
  return data.count
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// CHANGED: createdAt -> "Just now" / "5 min ago" / "3 hours ago" / "21 Nov 2026" (same as patient)
export const formatHospitalNotificationTime = (createdAt: string) => {
  const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`
  const [year, month, day] = createdAt.slice(0, 10).split("-")
  return `${day} ${months[Number(month) - 1]} ${year}`
}

// CHANGED: backend can send types the hospital UI has no icon for (cancellation, reschedule, stock...)
// -> map them, otherwise notificationTypeStyles[type] is undefined and the icon breaks
export const toHospitalNotificationType = (type: string): HospitalNotificationType => {
  if (type === "stock") return "blood"
  if (
    type === "appointment" ||
    type === "emergency" ||
    type === "blood" ||
    type === "bed" ||
    type === "review" ||
    type === "payment"
  ) {
    return type
  }
  return "system"
}
