import { useEffect } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { patientCardClass, patientOutlineButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { formatNotificationTime, patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getMyNotificationsThunk,
  getUnreadCountThunk, // CHANGED
  markAllNotificationsReadThunk,
  markNotificationReadThunk,
  setNotificationFilter,
} from "../../store/slice/patientNotification.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientNotificationFilter } from "../../types/type/patientType/PatientDashboard.type"

// CHANGED: data from the API (Redux), no useState, no outlet notifications
const filters: { value: PatientNotificationFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" }, // CHANGED: new tab
]

const Notifications = () => {
  const { patient } = useOutletContext<PatientOutletContext>() // only for links
  const dispatch = useAppDispatch()
  const { notifications, unreadCount, filter, isLoading, error } = useAppSelector((state) => state.patientNotification)

  // fresh list every time the page opens
  useEffect(() => {
    dispatch(getMyNotificationsThunk())
    dispatch(getUnreadCountThunk()) // CHANGED: so "Mark all as read" is enabled
  }, [dispatch])

  // CHANGED: one list for each tab
  const unreadList = notifications.filter((notification) => !notification.isRead)
  const readList = notifications.filter((notification) => notification.isRead)
  const lists = { all: notifications, unread: unreadList, read: readList }
  const shownNotifications = lists[filter]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Notifications</h1>
          <p className="text-sm text-patient-muted">{unreadCount} unread</p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(markAllNotificationsReadThunk())}
          disabled={unreadCount === 0}
          className={`${patientOutlineButtonClass} disabled:opacity-50`}
        >
          Mark all as read
        </button>
      </div>

      <div className="flex gap-2">
        {/* CHANGED: label and count for each tab */}
        {filters.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => dispatch(setNotificationFilter(tab.value))}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              filter === tab.value
                ? "bg-patient-primary text-white"
                : "border border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
            }`}
          >
            {tab.label} ({lists[tab.value].length})
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>Loading notifications...</p>
      ) : error ? (
        <p className={`${patientCardClass} text-center text-sm text-red-600`}>{error}</p>
      ) : shownNotifications.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No notifications here.</p>
      ) : (
        <ul className={`${patientCardClass} flex flex-col divide-y divide-patient-border/60 p-0`}>
          {shownNotifications.map((notification) => (
            <li key={notification.id}>
              <Link
                to={patientPath(notification.link || "notifications", patient.id)}
                onClick={() => {
                  if (!notification.isRead) dispatch(markNotificationReadThunk(notification.id)) // only unread ones call the API
                }}
                className={`flex items-start gap-3 px-5 py-4 no-underline hover:bg-patient-bg ${!notification.isRead ? "bg-patient-bg/60" : ""}`}
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${!notification.isRead ? "bg-patient-primary" : "bg-slate-300"}`} />
                <span className="flex-1">
                  <span className={`block text-sm text-patient-navy ${!notification.isRead ? "font-semibold" : ""}`}>
                    {notification.message}
                  </span>
                  <span className="text-xs text-patient-muted">{formatNotificationTime(notification.createdAt)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Notifications
