import { Check } from "lucide-react"
import { Link } from "react-router-dom"
import { notificationTypeStyles } from "../../constants/hospitalConstants/hospitalNotification.constants"
import { hospitalPath } from "../../services/helper/hospitalHelper/hospitalDashboard.helper"
import { formatHospitalNotificationTime } from "../../services/helper/hospitalHelper/hospitalNotification.helper" // CHANGED
import type { HospitalNotificationItemProps } from "../../types/interface/hospitalInterface/HospitalNotification.interface"

const HospitalNotificationItem = ({ notification, hospitalId, onMarkRead }: HospitalNotificationItemProps) => {
  const type = notificationTypeStyles[notification.type] ?? notificationTypeStyles.system // unknown type -> System
  const Icon = type.icon
  const unread = !notification.isRead // API sends isRead
  const isPinned = notification.type === "emergency" && unread // red style for unread emergencies

  return (
    <li
      className={`flex flex-wrap items-start gap-4 p-4 sm:flex-nowrap ${isPinned ? "border-l-4 border-red-500 bg-red-50" : unread ? "bg-hospital-bg/60" : ""
        }`} // CHANGED: pinned emergency = red left bar + red background
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${type.className}`}>
        <Icon size={18} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {unread && <span className="h-2 w-2 shrink-0 rounded-full bg-hospital-primary" aria-label="Unread" />}
          <p className={`text-sm text-hospital-navy ${unread ? "font-semibold" : ""}`}>{notification.message}</p>
        </div>
        {/* CHANGED: type shown as a small coloured chip */}
        <div className="mt-1 flex items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${type.className}`}>{type.label}</span>
          <span className="text-xs text-hospital-muted">{formatHospitalNotificationTime(notification.createdAt)}</span>
        </div>
      </div>

      <div className="flex shrink-0 gap-2">
        {unread && (
          <button
            type="button"
            onClick={() => onMarkRead(notification.id)}
            className="flex items-center gap-1.5 rounded-md border border-hospital-border bg-white px-3 py-1.5 text-xs font-semibold text-hospital-navy hover:bg-hospital-bg"
          >
            <Check size={14} /> Mark as read
          </button>
        )}
        {/* Opening the section also marks it as read */}
        <Link
          to={hospitalPath(notification.link || "notifications", hospitalId)} // CHANGED: empty link -> stay on Notifications
          onClick={() => onMarkRead(notification.id)}
          className="rounded-md bg-hospital-primary px-3 py-1.5 text-xs font-semibold text-white no-underline hover:bg-hospital-primary-dark"
        >
          Open
        </Link>
      </div>
    </li>
  )
}

export default HospitalNotificationItem
