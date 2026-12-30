import type { LucideIcon } from "lucide-react"


// Tabs on the Notifications page
export type HospitalNotificationFilter = "all" | "unread" | "read" // CHANGED: + "read"

export type NotificationTypeStyle = {
  label: string
  icon: LucideIcon
  className: string // icon circle colours
}