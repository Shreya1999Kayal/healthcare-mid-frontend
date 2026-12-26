import { useEffect, useRef } from "react" // CHANGED: + useRef (latest selected camp for the socket listener)
import { Link, Navigate, Outlet, useLocation, useParams } from "react-router-dom"
import { toast } from "sonner" // CHANGED

import BloodBankSidebar from "./BloodBankSidebar"
import BloodBankTopbar from "./BloodBankTopbar"


import {
  bloodBankCardClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants" // CHANGED: bloodBankNotifications (mock) removed; BLOOD_BANK_TODAY, roleLabels removed
// CHANGED: bloodBankAccounts / verificationStatusStyles import removed (no more sample banks)
// CHANGED: DEFAULT_LOW_STOCK_LIMIT / bloodBankStock import removed (inventory comes from the API)
// CHANGED: bloodBankRequests sample import removed (requests start empty)
import {
  bloodBankPath,
  getBloodBankSection,
  getNavLinksForRole,
  isSectionForRole,
} from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import { isBloodBankSectionLocked } from "../../../services/helper/blood/bloodBankHelper/bloodBankVerification.helper"
import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import type { BloodGroup } from "../../../types/type/public/Blood.type" // CHANGED: BloodStock no longer needed here
import type { BloodBankRole, BloodBankNotificationApi } from "../../../types/type/blood/bloodBankType/BloodBankDashboard.type" // CHANGED: BloodBankNotification -> BloodBankNotificationApi
import type {
  BloodBankAccount,
  BloodBankDocuments,
  BloodBankVerificationValues,
} from "../../../types/type/blood/bloodBankType/BloodBankVerification.type"
import BloodBankNavItem from "../../../components/bloodDonation/bloodBank/BloodBankNavItem"
import BloodBankLockedSection from "../../../components/bloodDonation/bloodBank/BloodBankLockedSection"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { getBloodBankProfileThunk, getBloodBankVerificationThunk, submitBloodBankVerificationThunk } from "../../../store/slice/bloodBank.slice" // CHANGED: + getBloodBankProfileThunk
import {
  getBloodInventoryThunk,
  updateBloodUnitsThunk,
  updateLowStockLimitThunk,
} from "../../../store/slice/bloodInventory.slice" // CHANGED: real inventory
import {
  acceptBloodRequestThunk,
  cancelAcceptedBloodRequestThunk, // CHANGED
  deliverBloodRequestThunk,
  getBloodBankRequestsThunk,
  rejectBloodRequestThunk,
} from "../../../store/slice/bloodRequest.slice" // CHANGED: real blood requests
import {
  acceptBloodBankPatientRequestThunk,
  cancelBloodBankPatientRequestThunk, // CHANGED
  deliverBloodBankPatientRequestThunk,
  dispatchBloodBankPatientRequestThunk,
  getBloodBankPatientRequestsThunk,
  rejectBloodBankPatientRequestThunk,
} from "../../../store/slice/bloodBankPatientRequest.slice" // CHANGED: patient requests
import { socket } from "../../../socket" // CHANGED: Socket.IO client
import { getCampProfileThunk } from "../../../store/slice/campProfile.slice" // CHANGED: camp Profile
import { getCampDonorsThunk } from "../../../store/slice/campDonor.slice" // CHANGED: live refresh of camp Donors
import { getCampEventsThunk } from "../../../store/slice/campEvent.slice" // CHANGED: registration counts on camp cards
import { getCampCollectionsThunk } from "../../../store/slice/campCollection.slice" // CHANGED: live refresh of camp Collections
import {
  addLiveNotification,
  getBloodBankNotificationsThunk,
  getBloodBankUnreadCountThunk,
  markAllBloodBankNotificationsReadThunk,
  markBloodBankNotificationReadThunk,
} from "../../../store/slice/bloodBankNotification.slice" // CHANGED

const BloodBankLayout = () => {
  const { pathname } = useLocation()
  // :id of the child route = logged in user's id (LoginForm opens /bloodDonationDashboard/dashboard/<user.id>)
  const { id = "" } = useParams()

  const dispatch = useAppDispatch() // CHANGED
  const { user } = useAppSelector((state) => state.auth) // CHANGED: logged in blood bank / camp
  const { verification, profile, isError } = useAppSelector((state) => state.bloodBank) // CHANGED: + profile (photo)
  const { profile: campProfile } = useAppSelector((state) => state.campProfile) // CHANGED: camp photo
  const { stock, lowStockLimit } = useAppSelector((state) => state.bloodInventory) // CHANGED: saved inventory, starts at 0
  // CHANGED: "verifications" useState with the sample banks removed

  // CHANGED: notifications from Redux (was useState with mock bloodBankNotifications)
  const { notifications, unreadCount } = useAppSelector((state) => state.bloodBankNotification)

  // CHANGED: the socket listener has no dependencies, so it reads the latest values from refs
  const { selectedCampId } = useAppSelector((state) => state.campDonor)
  const campIdRef = useRef(selectedCampId)
  const roleRef = useRef(user?.role)
  useEffect(() => {
    campIdRef.current = selectedCampId
    roleRef.current = user?.role
  }, [selectedCampId, user?.role])
  // CHANGED: stock useState removed -> state.bloodInventory.stock
  // CHANGED: real requests from the API (useState removed)
  const { requests } = useAppSelector((state) => state.bloodRequest)
  const { requests: patientRequests } = useAppSelector((state) => state.bloodBankPatientRequest) // CHANGED
  // CHANGED: lowStockLimit useState removed -> state.bloodInventory.lowStockLimit

  // CHANGED: API calls instead of local state
  const markRead = (notificationId: string) => {
    dispatch(markBloodBankNotificationReadThunk(notificationId))
  }

  const markAllRead = () => {
    dispatch(markAllBloodBankNotificationsReadThunk())
  }

  // CHANGED: accept -> API; reserved units are worked out from accepted requests (buildInventoryRows)
  const acceptRequest = async (requestId: string) => {
    const response = await dispatch(acceptBloodRequestThunk(requestId))
    if (acceptBloodRequestThunk.fulfilled.match(response)) return true
    toast.error(response.payload?.message ?? "Could not accept the request.")
    return false
  }

  // CHANGED: reject with reason -> API
  const rejectRequest = async (requestId: string, reason: string) => {
    const response = await dispatch(rejectBloodRequestThunk({ requestId, reason }))
    if (rejectBloodRequestThunk.fulfilled.match(response)) return true
    toast.error(response.payload?.message ?? "Could not reject the request.")
    return false
  }

  // CHANGED: deliver -> API takes units off the saved total, so reload the inventory
  const deliverRequest = async (requestId: string) => {
    const response = await dispatch(deliverBloodRequestThunk(requestId))
    if (deliverBloodRequestThunk.fulfilled.match(response)) {
      if (user?.role !== "camp") dispatch(getBloodInventoryThunk()) // CHANGED: camp has no inventory
      return true
    }
    toast.error(response.payload?.message ?? "Could not mark as delivered.")
    return false
  }

  // CHANGED: patient request actions (errors are toasted here, same as hospital requests)
  const acceptPatientRequest = async (id: string) => {
    const response = await dispatch(acceptBloodBankPatientRequestThunk(id))
    if (acceptBloodBankPatientRequestThunk.fulfilled.match(response)) return true
    toast.error(response.payload?.message ?? "Could not accept the request.")
    return false
  }

  const rejectPatientRequest = async (id: string, reason: string) => {
    const response = await dispatch(rejectBloodBankPatientRequestThunk({ id, reason }))
    if (rejectBloodBankPatientRequestThunk.fulfilled.match(response)) return true
    toast.error(response.payload?.message ?? "Could not reject the request.")
    return false
  }

  // CHANGED: new - bank can't deliver an accepted hospital request
  const cancelRequest = async (requestId: string, reason: string) => {
    const response = await dispatch(cancelAcceptedBloodRequestThunk({ requestId, reason }))
    if (cancelAcceptedBloodRequestThunk.fulfilled.match(response)) return true
    toast.error(response.payload?.message ?? "Could not cancel the request.")
    return false
  }

  // CHANGED: new - bank can't deliver an accepted patient request
  const cancelPatientRequest = async (id: string, reason: string) => {
    const response = await dispatch(cancelBloodBankPatientRequestThunk({ id, reason }))
    if (cancelBloodBankPatientRequestThunk.fulfilled.match(response)) return true
    toast.error(response.payload?.message ?? "Could not cancel the request.")
    return false
  }

  const dispatchPatientRequest = async (id: string) => {
    const response = await dispatch(dispatchBloodBankPatientRequestThunk(id))
    if (dispatchBloodBankPatientRequestThunk.fulfilled.match(response)) return true
    toast.error(response.payload?.message ?? "Could not mark as dispatched.")
    return false
  }

  // deliver takes units out of the saved stock -> reload inventory
  const deliverPatientRequest = async (id: string) => {
    const response = await dispatch(deliverBloodBankPatientRequestThunk(id))
    if (deliverBloodBankPatientRequestThunk.fulfilled.match(response)) {
      if (user?.role !== "camp") dispatch(getBloodInventoryThunk()) // CHANGED: camp has no inventory
      return true
    }
    toast.error(response.payload?.message ?? "Could not mark as delivered.")
    return false
  }

  // CHANGED: saves one group's units in the backend
  const updateStock = async (group: BloodGroup, units: number) => {
    const response = await dispatch(updateBloodUnitsThunk({ group, totalUnits: units }))
    if (updateBloodUnitsThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not update units.")
  }

  // CHANGED: saves the low stock limit (Settings) in the backend
  const changeLowStockLimit = async (limit: number) => {
    const response = await dispatch(updateLowStockLimitThunk(limit))
    if (updateLowStockLimitThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not update the low stock limit.")
  }

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // CHANGED: load the real verification status once
  useEffect(() => {
    dispatch(getBloodBankVerificationThunk())
  }, [dispatch])

  // CHANGED: inventory API works only after admin approval, so load it once approved
  const verificationStatus = verification?.status
  const userRole = user?.role // CHANGED
  useEffect(() => {
    if (verificationStatus === "approved") {
      if (userRole !== "camp") dispatch(getBloodInventoryThunk()) // CHANGED: inventory is blood bank only
      // CHANGED: camp loads its own profile, blood bank loads the bank profile (photo only exists after approval)
      if (userRole === "camp") {
        dispatch(getCampProfileThunk())
      } else {
        dispatch(getBloodBankProfileThunk())
      }
      // CHANGED: requests are blood bank only (camp has no Blood requests section)
      if (userRole !== "camp") {
        dispatch(getBloodBankRequestsThunk())
        dispatch(getBloodBankPatientRequestsThunk())
      }
    }
  }, [dispatch, verificationStatus, userRole]) // CHANGED: + userRole

  // CHANGED: Effect 1 (docs "Disconnection") - connect when the layout opens, close when it closes
  // StrictMode in dev runs: connect -> disconnect -> connect (normal)
  useEffect(() => {
    socket.connect() // no-op if already connected

    return () => {
      socket.disconnect()
    }
  }, [])

  // CHANGED: Effect 2 (docs) - named listeners, removed one by one in the cleanup, no dependencies
  // Listener is in the layout (parent), not in BloodNotifications page -> nothing missed on other pages
  useEffect(() => {
    // first load + reload after a temporary disconnection (catch up on anything missed)
    function onConnect() {
      dispatch(getBloodBankNotificationsThunk())
      dispatch(getBloodBankUnreadCountThunk())
    }

    // a new notification arrived from the server
    function onNotification(value: BloodBankNotificationApi) {
      dispatch(addLiveNotification(value))
      toast(value.message) // shows on every page

      // refresh the section the notification is about
      if (value.type === "blood" && roleRef.current !== "camp") { // CHANGED: camp has no Blood requests section
        dispatch(getBloodBankRequestsThunk())
        dispatch(getBloodBankPatientRequestsThunk())
      }
      if (value.type === "stock") {
        dispatch(getBloodInventoryThunk())
      }
      if (value.type === "system") {
        dispatch(getBloodBankVerificationThunk()) // e.g. verification approved / rejected
      }

      // CHANGED: camp - refresh the section the notification points to (link = section name)
      if (roleRef.current === "camp") {
        if (value.link === "donors") {
          // new registration / invite accepted or declined
          dispatch(getCampDonorsThunk(campIdRef.current))
          dispatch(getCampEventsThunk())
        }
        if (value.link === "collections") {
          dispatch(getCampCollectionsThunk()) // handover accepted / rejected by the bank
        }
        if (value.link === "campProfile") {
          dispatch(getCampProfileThunk())
        }
      }
    }

    // token expired (15 min) -> a normal API call refreshes the cookie, then connect again
    async function onConnectError(error: Error) {
      if (error.message === "TOKEN_INVALID") {
        await dispatch(getBloodBankUnreadCountThunk())
        socket.connect()
      }
    }

    socket.on("connect", onConnect)
    socket.on("notification", onNotification)
    socket.on("connect_error", onConnectError)

    return () => {
      socket.off("connect", onConnect)
      socket.off("notification", onNotification)
      socket.off("connect_error", onConnectError)
    }
  }, [dispatch])

  // CHANGED: load now, and every 30 seconds while the socket is not connected
  // (Vercel can't run Socket.IO, so there onConnect above never runs)
  useEffect(() => {
    const loadNotifications = () => {
      dispatch(getBloodBankNotificationsThunk())
      dispatch(getBloodBankUnreadCountThunk())
    }

    loadNotifications()
    const timer = setInterval(() => {
      if (!socket.connected) loadNotifications()
    }, 30000)

    return () => clearInterval(timer)
  }, [dispatch])

  // CHANGED: new - Vercel has no socket, so reload the request lists every 30 seconds
  useEffect(() => {
    if (verificationStatus !== "approved" || userRole === "camp") return // requests are for approved banks only

    const timer = setInterval(() => {
      if (socket.connected) return // the socket already brings new requests
      dispatch(getBloodBankRequestsThunk())
      dispatch(getBloodBankPatientRequestsThunk())
    }, 30000)

    return () => clearInterval(timer)
  }, [dispatch, verificationStatus, userRole])

  // CHANGED: URL id must be the logged in user's id (no more sample banks bb1, bc1...)
  if (!user || user.id !== id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blood-bg p-4">
        <div className={`${bloodBankCardClass} w-full max-w-md`}>
          <h1 className="text-xl font-bold text-blood-navy">Dashboard not found</h1>
          <p className="mt-1 text-sm text-blood-muted">You can open only your own dashboard.</p>
          {user && (
            <Link to={bloodBankPath("dashboard", user.id)} className="mt-4 inline-block text-sm font-semibold text-blood-primary-dark">
              Go to my dashboard
            </Link>
          )}
        </div>
      </div>
    )
  }

  // CHANGED: wait for the API before deciding which sections are locked
  if (!verification) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blood-bg p-4">
        <p className="text-sm text-blood-muted">{isError ?? "Loading your dashboard..."}</p>
      </div>
    )
  }

  // CHANGED: backend role "camp" = "bloodCamp" in the sidebar links
  const bankRole: BloodBankRole = user.role === "camp" ? "bloodCamp" : "bloodBank"

  // CHANGED: built from the logged in user + the verification from the API
  const bank: BloodBankAccount = {
    id: user.id,
    name: verification.details.bankName || user.name,
    city: verification.details.city,
    role: bankRole,
    photoUrl: (bankRole === "bloodCamp" ? campProfile?.photoUrl : profile?.photoUrl) ?? "", // CHANGED: camp photo from campProfile
    verification,
  }
  const status = verification.status
  const section = getBloodBankSection(pathname)

  // Sidebar shows only this role's links (like the admin-only Category link)
  const navLinks = getNavLinksForRole(bank.role)

  // CHANGED: sends details + PDFs (POST first time, PUT after rejection -> decided in the thunk)
  const submitVerification = async (details: BloodBankVerificationValues, documents: BloodBankDocuments) => {
    const response = await dispatch(submitBloodBankVerificationThunk({ details, documents }))

    if (submitBloodBankVerificationThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      return true
    }
    toast.error(response.payload?.message ?? "Could not send the verification.")
    return false
  }

  const outletContext: BloodBankOutletContext = {
    bank,
    notifications,
    stock,
    requests,
    lowStockLimit,
    onMarkRead: markRead,
    onMarkAllRead: markAllRead,
    onSubmitVerification: submitVerification,
    onUpdateStock: updateStock,
    onAcceptRequest: acceptRequest,
    onRejectRequest: rejectRequest,
    onDeliverRequest: deliverRequest,
    onChangeLowStockLimit: changeLowStockLimit, // CHANGED: API instead of local state
    patientRequests, // CHANGED
    onAcceptPatientRequest: acceptPatientRequest, // CHANGED
    onRejectPatientRequest: rejectPatientRequest, // CHANGED
    onDispatchPatientRequest: dispatchPatientRequest, // CHANGED
    onDeliverPatientRequest: deliverPatientRequest, // CHANGED
    onCancelRequest: cancelRequest, // CHANGED
    onCancelPatientRequest: cancelPatientRequest, // CHANGED
  }

  // A camp-only URL typed by a blood bank goes back to the dashboard (like AdminProtect)
  if (!isSectionForRole(section, bank.role)) {
    return <Navigate to={bloodBankPath("dashboard", bank.id)} replace />
  }

  return (
    <div className="flex min-h-screen bg-blood-bg">
      <BloodBankSidebar bank={bank} navLinks={navLinks} unread={unreadCount} /> {/* CHANGED: sidebar badge count */}

      <div className="flex min-w-0 flex-1 flex-col">
        <BloodBankTopbar bank={bank} unread={unreadCount} /> {/* CHANGED: count from Redux */}

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-blood-primary p-2 lg:hidden">
          {navLinks.map(({ label, section: linkSection, icon }) => (
            <BloodBankNavItem
              key={linkSection}
              label={label}
              icon={icon}
              to={bloodBankPath(linkSection, bank.id)}
              locked={isBloodBankSectionLocked(linkSection, status)}
              badge={linkSection === "notifications" ? unreadCount : 0} // CHANGED: badge on mobile menu too
              compact
            />
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-8">
          {/* Before approval only Verification opens; a locked URL typed by hand shows the locked message */}
          {isBloodBankSectionLocked(section, status) ? (
            <BloodBankLockedSection bankId={bank.id} status={status} />
          ) : (
            <Outlet key={bank.id} context={outletContext} />
          )}
        </main>
      </div>
    </div>
  )
}

export default BloodBankLayout