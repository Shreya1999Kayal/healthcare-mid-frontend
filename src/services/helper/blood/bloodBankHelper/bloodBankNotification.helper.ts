import type { ApiResponse } from "../../../../types/interface/auth.interface" // CHANGED
import type {
  BloodBankNotification,
  BloodBankNotificationApi,
  BloodBankNotificationFilter,
  BloodBankNotificationType,
} from "../../../../types/type/blood/bloodBankType/BloodBankDashboard.type"
import { formatHospitalNotificationTime } from "../../hospitalHelper/hospitalNotification.helper" // CHANGED: same "5 min ago" text

export const filterBloodBankNotifications = (notifications: BloodBankNotification[], filter: BloodBankNotificationFilter) => {
  if (filter === "unread") return notifications.filter((notification) => notification.unread)
  if (filter === "read") return notifications.filter((notification) => !notification.unread)
  return notifications
}

export const countBloodBankNotifications = (notifications: BloodBankNotification[], filter: BloodBankNotificationFilter) =>
  filterBloodBankNotifications(notifications, filter).length

// CHANGED: backend type -> the 4 icon types the UI already has
const toBloodBankNotificationType = (type: string): BloodBankNotificationType => {
  if (type === "blood") return "request"
  if (type === "stock") return "stock"
  if (type === "review") return "review"
  return "system"
}

// CHANGED: backend shape -> UI shape (isRead -> unread, createdAt -> time)
export const toBloodBankNotification = (item: BloodBankNotificationApi): BloodBankNotification => ({
  id: item.id,
  type: toBloodBankNotificationType(item.type),
  message: item.message,
  time: formatHospitalNotificationTime(item.createdAt),
  unread: !item.isRead,
  link: item.link || "notifications",
})

// CHANGED: API -> list
export const getBloodBankNotificationsFromResponse = (response: ApiResponse) => {
  const data = response.data as { notifications: BloodBankNotificationApi[] }
  return data.notifications.map(toBloodBankNotification)
}

// CHANGED: API -> unread count
export const getBloodBankUnreadCountFromResponse = (response: ApiResponse) => {
  const data = response.data as { count: number }
  return data.count
}
