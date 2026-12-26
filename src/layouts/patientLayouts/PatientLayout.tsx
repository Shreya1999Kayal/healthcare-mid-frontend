import { useEffect } from "react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import { toast } from "sonner" // CHANGED: popup for live notifications

import PatientSidebar from "./PatientSidebar"
import PatientTopbar from "./PatientTopbar"
import PatientNavItem from "../../components/patient/PatientNavItem"
import {
  PATIENT_NOTIFICATION_POLL_MS, // CHANGED
  patientCardClass,
  patientNavLinks,
} from "../../constants/patientConstants/patientDashboard.constants"
import { emptyPatientProfileForm } from "../../constants/patientConstants/patientProfile.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { toPatientProfileForm } from "../../services/helper/patientHelper/patientProfile.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getPatientProfileThunk } from "../../store/slice/patient.slice"
import {
  addLivePatientNotification,
  getMyNotificationsThunk,
  getUnreadCountThunk,
} from "../../store/slice/patientNotification.slice" // CHANGED: + live notification + list
import { getSavedFavoriteIdsThunk } from "../../store/slice/patientFavorite.slice"
// CHANGED: slices refreshed when their notification type arrives
import { getMyAppointmentsThunk } from "../../store/slice/patientAppointment.slice"
import { getMyPaymentsThunk } from "../../store/slice/patientPaymentHistory.slice"
import { getPatientDashboardThunk } from "../../store/slice/patientDashboard.slice"
import { getMyPrescriptionsThunk } from "../../store/slice/patientPrescription.slice"
import { getMyFollowUpsThunk } from "../../store/slice/patientFollowUp.slice"
import { getMyEmergencyRequestsThunk } from "../../store/slice/patientEmergencyRequest.slice"
import { getMyBloodRequestsThunk } from "../../store/slice/patientBloodRequest.slice"
import { getMyReviewsThunk } from "../../store/slice/patientReview.slice"
import { socket } from "../../socket" // CHANGED: same Socket.IO client as doctor / hospital / blood bank
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientAccount, PatientNotification } from "../../types/type/patientType/PatientDashboard.type" // CHANGED: + PatientNotification (socket data type)

// No admin approval for patients: every section opens right away
const PatientLayout = () => {
  const { pathname } = useLocation()
  const { id = "" } = useParams()

  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const { profile } = useAppSelector((state) => state.patient)
  const { unreadCount } = useAppSelector((state) => state.patientNotification) // bell + sidebar badge from Redux

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // load the profile + saved ids once
  useEffect(() => {
    dispatch(getPatientProfileThunk())
    dispatch(getSavedFavoriteIdsThunk())
  }, [dispatch])

  // CHANGED: removed the "unread count on every page change" effect - Socket.IO now pushes new ones live

  // CHANGED: Effect 1 - connect when the layout opens, close when it closes (logout / leave dashboard)
  useEffect(() => {
    socket.connect() // no-op if already connected

    return () => {
      socket.disconnect()
    }
  }, [])

  // CHANGED: Vercel has no Socket.IO server, so load the count without waiting for the socket
  useEffect(() => {
    dispatch(getUnreadCountThunk())

    const timer = setInterval(() => {
      if (socket.connected) return // live updates already work
      dispatch(getUnreadCountThunk())
      dispatch(getMyNotificationsThunk())
    }, PATIENT_NOTIFICATION_POLL_MS)

    return () => clearInterval(timer)
  }, [dispatch])

  // CHANGED: Effect 2 - named listeners, removed one by one in the cleanup
  // Listener is in the layout (parent) -> works on every patient page
  useEffect(() => {
    // first load + reload after a temporary disconnection
    function onConnect() {
      dispatch(getMyNotificationsThunk())
      dispatch(getUnreadCountThunk())
    }

    // a new notification arrived from the server
    function onNotification(value: PatientNotification) {
      dispatch(addLivePatientNotification(value)) // list + bell + sidebar badge
      toast(value.message) // shows on every page

      // refresh the page data this notification is about
      switch (value.type) {
        case "appointment": // booked / confirmed / completed / cancelled / rescheduled
        case "payment": // payment received
          dispatch(getMyAppointmentsThunk())
          dispatch(getMyPaymentsThunk())
          dispatch(getPatientDashboardThunk())
          break
        case "prescription": // doctor added a prescription
          dispatch(getMyPrescriptionsThunk())
          break
        case "followUp": // doctor set / moved a follow-up
          dispatch(getMyFollowUpsThunk())
          break
        case "emergency": // hospital accepted / rejected / completed ambulance or bed, bed hold expired
          dispatch(getMyEmergencyRequestsThunk())
          break
        case "blood": // blood bank / camp accepted / rejected / expired / refund
          dispatch(getMyBloodRequestsThunk(true)) // true = background refresh (no loading text)
          break
        case "review": // admin published / rejected my review
          dispatch(getMyReviewsThunk())
          break
        default:
          break // list + badge already updated
      }
    }

    // token expired -> a normal API call refreshes the cookie, then connect again
    async function onConnectError(error: Error) {
      if (error.message === "TOKEN_INVALID") {
        await dispatch(getUnreadCountThunk())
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

  // URL id must be the logged in user's id
  if (!user || user.id !== id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-patient-bg p-4">
        <div className={`${patientCardClass} w-full max-w-md`}>
          <h1 className="text-xl font-bold text-patient-navy">Patient not found</h1>
          <p className="mt-1 text-sm text-patient-muted">You can open only your own patient dashboard.</p>
          {user && (
            <Link to={patientPath("dashboard", user.id)} className="mt-4 inline-block text-sm font-semibold text-patient-primary">
              Go to my dashboard
            </Link>
          )}
        </div>
      </div>
    )
  }

  // until the API answers, show the account name from login
  const patient: PatientAccount = {
    id: user.id,
    profile: profile ? toPatientProfileForm(profile) : { ...emptyPatientProfileForm, name: user.name, email: user.email },
  }

  const outletContext: PatientOutletContext = {
    patient,
  }

  return (
    <div className="flex min-h-screen bg-patient-bg">
      <PatientSidebar patient={patient} unread={unreadCount} /> {/* CHANGED: sidebar badge count */}

      <div className="flex min-w-0 flex-1 flex-col">
        <PatientTopbar patient={patient} unread={unreadCount} />

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-patient-primary p-2 lg:hidden">
          {patientNavLinks.map(({ label, section, icon }) => (
            <PatientNavItem
              key={section}
              label={label}
              icon={icon}
              to={patientPath(section, patient.id)}
              compact
              badge={section === "notifications" ? unreadCount : 0} // CHANGED: badge on mobile menu too
            />
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-8">
          <Outlet key={patient.id} context={outletContext} />
        </main>
      </div>
    </div>
  )
}

export default PatientLayout
