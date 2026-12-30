import { CalendarClock, CalendarPlus, CalendarX, ShieldCheck, Star } from "lucide-react" // CHANGED: + Star
import type { DoctorNotificationType } from "../../types/type/doctorType/DoctorDashboard.type"
import type { DoctorTabOption } from "../../types/type/doctorType/DoctorAppointments.type"
import type { NotificationReadFilter, NotificationTypeStyle } from "../../types/type/doctorType/DoctorNotifications.type"

// Value of the type filter that shows every type
export const ALL_TYPES = "all"

export const notificationReadTabs: DoctorTabOption<NotificationReadFilter>[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "read", label: "Read" }, // CHANGED: new tab
]

export const notificationTypeStyles: Record<DoctorNotificationType, NotificationTypeStyle> = {
  appointment: { label: "New appointment", icon: CalendarPlus, className: "bg-doctor-bg-soft text-doctor-primary-dark" },
  cancellation: { label: "Cancellation", icon: CalendarX, className: "bg-red-50 text-red-600" },
  reschedule: { label: "Reschedule", icon: CalendarClock, className: "bg-orange-50 text-orange-700" },
  review: { label: "Review", icon: Star, className: "bg-amber-50 text-amber-700" }, // CHANGED
  system: { label: "Account", icon: ShieldCheck, className: "bg-violet-50 text-violet-700" }, // CHANGED: approve / reject
}

export const notificationTypeList = Object.keys(notificationTypeStyles) as DoctorNotificationType[]

// CHANGED: bell count reloads every minute, because the socket may not connect on Vercel
export const NOTIFICATION_REFRESH_MS = 60000
