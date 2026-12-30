import { useEffect } from "react"
import { BellOff, CheckCheck } from "lucide-react"
import { useNavigate, useOutletContext } from "react-router-dom"
import BloodBankFilterTabs from "../../../components/bloodDonation/bloodBank/BloodBankFilterTabs" // CHANGED
import { bloodBankNotificationFilters } from "../../../constants/blood/bloodBankConstants/bloodBankNotification.constants" // CHANGED
import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { donorPath } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import {
  getDonorNotificationsThunk,
  getDonorUnreadCountThunk,
  markAllDonorNotificationsReadThunk,
  markDonorNotificationReadThunk,
  setDonorNotificationFilter,
} from "../../../store/slice/donorNotification.slice" // CHANGED
import type { DonorOutletContext } from "../../../types/interface/blood/donorInterface/DonorDashboard.interface"
import type { DonorNotification } from "../../../types/type/blood/donorType/DonorNotification.type" // CHANGED

const DonorNotifications = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { donor } = useOutletContext<DonorOutletContext>()
  const { notifications, unreadCount, filter, isLoading, error } = useAppSelector((state) => state.donorNotifications) // CHANGED: + filter

  useEffect(() => {
    dispatch(getDonorNotificationsThunk())
    dispatch(getDonorUnreadCountThunk())
  }, [dispatch])

  // CHANGED: one list for each tab
  const lists = {
    all: notifications,
    unread: notifications.filter((item) => !item.isRead),
    read: notifications.filter((item) => item.isRead),
  }
  const shownNotifications = lists[filter]
  const tabs = bloodBankNotificationFilters.map((tab) => ({ ...tab, count: lists[tab.value].length }))

  const openNotification = (item: DonorNotification) => {
    if (!item.isRead) dispatch(markDonorNotificationReadThunk(item.id))
    if (item.link) navigate(donorPath(item.link, donor.id))
  }

  return (
    <section className="flex flex-col gap-5">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-blood-navy">Notifications</h1>
          <p className="text-sm text-blood-muted">{unreadCount} unread</p>
        </div>
        <button
          type="button"
          disabled={unreadCount === 0}
          onClick={() => dispatch(markAllDonorNotificationsReadThunk())}
          className="flex items-center gap-2 rounded-md bg-blood-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          <CheckCheck size={16} /> Mark all read
        </button>
      </header>

      {/* CHANGED: All / Unread / Read */}
      <BloodBankFilterTabs options={tabs} value={filter} onChange={(value) => dispatch(setDonorNotificationFilter(value))} />

      {error && (
        <div role="alert" className={`${donorCardClass} text-red-700`}>
          {error}
          <button type="button" onClick={() => dispatch(getDonorNotificationsThunk())} className="ml-2 underline">
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <p className={donorCardClass}>Loading notifications...</p>
      ) : shownNotifications.length === 0 ? (
        <div className={`${donorCardClass} flex flex-col items-center py-12`}>
          <BellOff />
          <p>No notifications here</p>
        </div>
      ) : (
        <ul className={`${donorCardClass} divide-y`}>
          {shownNotifications.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-4">
              <button type="button" className="text-left" onClick={() => openNotification(item)}>
                <span className={item.isRead ? "text-blood-muted" : "font-semibold text-blood-navy"}>{item.message}</span>
                <span className="block text-xs text-blood-muted">{new Date(item.createdAt).toLocaleString()}</span>
              </button>
              {!item.isRead && <span className="h-2 w-2 rounded-full bg-blood-primary" />}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default DonorNotifications
