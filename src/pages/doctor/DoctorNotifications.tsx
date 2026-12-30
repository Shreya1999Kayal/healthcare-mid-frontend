import { useEffect } from "react" // CHANGED: useState removed
import { useParams } from "react-router-dom" // CHANGED: useOutletContext removed
import { CheckCheck } from "lucide-react"
import DoctorEmptyState from "../../components/doctor/DoctorEmptyState"
import DoctorTabs from "../../components/doctor/DoctorTabs"
import NotificationItem from "../../components/doctor/NotificationItem"
import { doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { ALL_TYPES, notificationReadTabs, notificationTypeList, notificationTypeStyles } from "../../constants/doctorConstants/doctorNotifications.constants"
import { filterNotifications } from "../../services/helper/doctorHelper/doctorNotifications.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  getDoctorNotificationsThunk,
  markAllDoctorNotificationsReadThunk,
  markDoctorNotificationReadThunk,
  resetDoctorNotificationFilters,
  setDoctorNotificationReadFilter,
  setDoctorNotificationTypeFilter,
} from "../../store/slice/doctorNotification.slice" // CHANGED
import type { NotificationTypeFilter } from "../../types/type/doctorType/DoctorNotifications.type"

const DoctorNotifications = () => {
  const { id = "" } = useParams()
  const dispatch = useAppDispatch() // CHANGED
  const { notifications, unreadCount, readFilter, typeFilter, isLoading, isError } = useAppSelector(
    (state) => state.doctorNotification,
  ) // CHANGED: from API, not layout mock

  // CHANGED: fresh list every time the page opens
  useEffect(() => {
    dispatch(getDoctorNotificationsThunk())
  }, [dispatch])

  const visibleNotifications = filterNotifications(notifications, readFilter, typeFilter)
  const unreadInList = notifications.filter((notification) => !notification.isRead).length // CHANGED: isRead
  // CHANGED: count for each tab
  const tabCounts = {
    all: notifications.length,
    unread: unreadInList,
    read: notifications.length - unreadInList,
  }
  const tabs = notificationReadTabs.map((tab) => ({
    ...tab,
    count: tabCounts[tab.id], // CHANGED
  }))

  // CHANGED: only unread ones call the API
  const markRead = (notificationId: string) => {
    const item = notifications.find((notification) => notification.id === notificationId)
    if (item && !item.isRead) dispatch(markDoctorNotificationReadThunk(notificationId))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Notifications</h1>
          <p className="text-sm text-doctor-muted">{unreadCount} unread</p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(markAllDoctorNotificationsReadThunk())} // CHANGED
          disabled={unreadCount === 0}
          className="flex items-center gap-2 rounded-md border border-doctor-primary bg-white px-4 py-2 text-sm font-semibold text-doctor-primary-dark hover:bg-doctor-bg-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCheck size={16} /> Mark all as read
        </button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* CHANGED: filters in Redux, not useState */}
        <DoctorTabs options={tabs} value={readFilter} onChange={(value) => dispatch(setDoctorNotificationReadFilter(value))} />
        <select
          value={typeFilter}
          onChange={(e) => dispatch(setDoctorNotificationTypeFilter(e.target.value as NotificationTypeFilter))}
          aria-label="Filter by type"
          className={doctorFieldClass}
        >
          <option value={ALL_TYPES}>All types</option>
          {notificationTypeList.map((type) => (
            <option key={type} value={type}>
              {notificationTypeStyles[type].label}
            </option>
          ))}
        </select>
      </div>

      {/* CHANGED: loading + error states */}
      {isLoading ? (
        <p className={`${doctorCardClass} text-center text-sm text-doctor-muted`}>Loading notifications...</p>
      ) : isError ? (
        <p className={`${doctorCardClass} text-center text-sm text-red-600`}>{isError}</p>
      ) : visibleNotifications.length > 0 ? (
        <ul className={`${doctorCardClass} divide-y divide-doctor-border overflow-hidden p-0!`}>
          {visibleNotifications.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} doctorId={id} onMarkRead={markRead} />
          ))}
        </ul>
      ) : (
        <DoctorEmptyState
          title="You're all caught up"
          message="No notifications match this filter."
          actionLabel={readFilter !== "all" || typeFilter !== ALL_TYPES ? "Show all" : undefined}
          onAction={() => dispatch(resetDoctorNotificationFilters())} // CHANGED
        />
      )}
    </div>
  )
}

export default DoctorNotifications