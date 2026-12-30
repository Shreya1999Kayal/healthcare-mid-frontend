import type { LucideIcon } from "lucide-react"
import type { DoctorNotificationType } from "./DoctorDashboard.type"

export type NotificationReadFilter = "all" | "unread" | "read" // CHANGED: + "read"
export type NotificationTypeFilter = DoctorNotificationType | "all"

export type NotificationTypeStyle = {
  label: string
  icon: LucideIcon
  className: string
}