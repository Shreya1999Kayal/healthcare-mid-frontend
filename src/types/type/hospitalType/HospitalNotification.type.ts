import type { LucideIcon } from "lucide-react"


// Tabs on the Notifications page
export type HospitalNotificationFilter = "all" | "unread" 

export type NotificationTypeStyle = {
  label: string
  icon: LucideIcon
  className: string // icon circle colours
}