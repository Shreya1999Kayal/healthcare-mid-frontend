import { useEffect } from "react" // CHANGED: useState removed
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import { toast } from "sonner" // CHANGED

import HospitalSidebar from "./HospitalSidebar"
import HospitalTopbar from "./HospitalTopbar"
import HospitalNavItem from "../../components/hospital/HospitalNavItem"
import HospitalLockedSection from "../../components/hospital/HospitalLockedSection"
import { hospitalCardClass, hospitalNavLinks } from "../../constants/hospitalConstants/hospitalDashboard.constants" // CHANGED: hospitalNotifications removed
import { getHospitalSection, hospitalPath } from "../../services/helper/hospitalHelper/hospitalDashboard.helper"
import { isHospitalSectionLocked } from "../../services/helper/hospitalHelper/hospitalVerification.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { getHospitalVerificationThunk, submitHospitalVerificationThunk } from "../../store/slice/hospital.slice" // CHANGED
import {
  addLiveHospitalNotification,
  getHospitalNotificationsThunk,
  getHospitalUnreadCountThunk,
} from "../../store/slice/hospitalNotification.slice" // CHANGED: + live notification + list
import { getHospitalAppointmentsThunk } from "../../store/slice/hospitalAppointment.slice" // CHANGED: refresh on "appointment"
import { getHospitalEmergencyRequestsThunk } from "../../store/slice/hospitalEmergencyRequest.slice" // CHANGED: refresh on "emergency"
import { getHospitalBloodRequestsThunk } from "../../store/slice/hospitalBloodRequest.slice" // CHANGED: refresh on "blood"
import { getHospitalPatientBloodRequestsThunk } from "../../store/slice/hospitalPatientBloodRequest.slice" // CHANGED
import { getHospitalReviewsThunk } from "../../store/slice/hospitalReview.slice" // CHANGED: refresh on "review"
import { getHospitalDoctorRequestsThunk, getHospitalDoctorsThunk } from "../../store/slice/hospitalDoctor.slice" // CHANGED
import { socket } from "../../socket" // CHANGED: same Socket.IO client as the blood bank
import type { HospitalOutletContext } from "../../types/interface/hospitalInterface/HospitalDashboard.interface"
import type { HospitalNotification } from "../../types/type/hospitalType/HospitalDashboard.type" // CHANGED: socket data type
import type { HospitalAccount, VerificationDocuments, VerificationFormValues } from "../../types/type/hospitalType/HospitalVerification.type" // CHANGED

const HospitalLayout = () => {
  const { pathname } = useLocation()
  // :id of the child route = logged in user's id (LoginForm opens /hospitalDashboard/dashboard/<user.id>)
  const { id = "" } = useParams()

  const dispatch = useAppDispatch() // CHANGED
  const { user } = useAppSelector((state) => state.auth) // CHANGED: logged in hospital account
  const { verification, isError } = useAppSelector((state) => state.hospital) // CHANGED: from the API, not mock data
  const { unreadCount } = useAppSelector((state) => state.hospitalNotification) // CHANGED: bell badge from Redux

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // CHANGED: load the real verification status once
  useEffect(() => {
    dispatch(getHospitalVerificationThunk())
  }, [dispatch])

  // CHANGED: removed the "unread count on every page change" effect - Socket.IO now pushes new ones live

  // CHANGED: Effect 1 (docs "Disconnection") - connect when the layout opens, close when it closes
  // StrictMode in dev runs: connect -> disconnect -> connect (normal)
  useEffect(() => {
    socket.connect() // no-op if already connected

    return () => {
      socket.disconnect()
    }
  }, [])

  // CHANGED: Effect 2 (docs) - named listeners, removed one by one in the cleanup
  // Listener is in the layout (parent), not in HospitalNotifications page -> nothing missed on other pages
  useEffect(() => {
    // first load + reload after a temporary disconnection (catch up on anything missed)
    function onConnect() {
      dispatch(getHospitalNotificationsThunk())
      dispatch(getHospitalUnreadCountThunk())
    }

    // a new notification arrived from the server
    function onNotification(value: HospitalNotification) {
      dispatch(addLiveHospitalNotification(value))
      toast(value.message) // shows on every page

      // CHANGED: switch instead of many ifs - one type -> one section refresh
      // "as string": the socket can also send "cancellation" / "reschedule", which HospitalNotificationType doesn't have
      switch (value.type as string) {
        case "appointment":
        case "cancellation":
        case "reschedule":
          dispatch(getHospitalAppointmentsThunk())
          break
        case "emergency":
          dispatch(getHospitalEmergencyRequestsThunk())
          break
        case "blood":
          dispatch(getHospitalBloodRequestsThunk())
          dispatch(getHospitalPatientBloodRequestsThunk())
          break
        case "review":
          dispatch(getHospitalReviewsThunk())
          break
        case "system":
          dispatch(getHospitalVerificationThunk()) // e.g. verification approved / rejected
          dispatch(getHospitalDoctorsThunk()) // CHANGED: doctor request approved -> My doctors
          dispatch(getHospitalDoctorRequestsThunk()) // CHANGED: approved / rejected -> Requests
          break
        default:
          break // payment, bed, stock... -> bell + list already updated
      }
    }

    // token expired (15 min) -> a normal API call refreshes the cookie, then connect again
    async function onConnectError(error: Error) {
      if (error.message === "TOKEN_INVALID") {
        await dispatch(getHospitalUnreadCountThunk())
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

  // CHANGED: URL id must be the logged in user's id (no more sample hospitals h1, h2...)
  if (!user || user.id !== id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-hospital-bg p-4">
        <div className={`${hospitalCardClass} w-full max-w-md`}>
          <h1 className="text-xl font-bold text-hospital-navy">Hospital not found</h1>
          <p className="mt-1 text-sm text-hospital-muted">You can open only your own hospital dashboard.</p>
          {user && (
            <Link to={hospitalPath("dashboard", user.id)} className="mt-4 inline-block text-sm font-semibold text-hospital-primary">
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
      <div className="flex min-h-screen items-center justify-center bg-hospital-bg p-4">
        <p className="text-sm text-hospital-muted">{isError ?? "Loading your hospital..."}</p>
      </div>
    )
  }

  // CHANGED: built from the logged in user + the verification from the API
  const hospital: HospitalAccount = {
    id: user.id,
    name: verification.details.hospitalName || user.name,
    city: verification.details.city,
    verification,
  }
  const status = verification.status

  // CHANGED: sends details + PDFs (POST first time, PUT after rejection -> decided in the thunk)
  const submitVerification = async (details: VerificationFormValues, documents: VerificationDocuments) => {
    const response = await dispatch(submitHospitalVerificationThunk({ details, documents }))

    if (submitHospitalVerificationThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      return true
    }
    toast.error(response.payload?.message ?? "Could not send the verification.")
    return false
  }

  const outletContext: HospitalOutletContext = {
    hospital,
    onSubmitVerification: submitVerification,
  }

  return (
    <div className="flex min-h-screen bg-hospital-bg">
      <HospitalSidebar hospital={hospital} unread={unreadCount} /> {/* CHANGED: sidebar badge count */}

      <div className="flex min-w-0 flex-1 flex-col">
        <HospitalTopbar hospital={hospital} unread={unreadCount} /> {/* CHANGED: count from API + socket */}

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-hospital-primary p-2 lg:hidden">
          {hospitalNavLinks.map(({ label, section, icon }) => (
            <HospitalNavItem
              key={section}
              label={label}
              icon={icon}
              to={hospitalPath(section, hospital.id)}
              locked={isHospitalSectionLocked(section, status)}
              badge={section === "notifications" ? unreadCount : 0} // CHANGED: badge on mobile menu too
              compact
            />
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-8">
          {/* Before approval only Verification opens; a locked URL typed by hand shows the locked message */}
          {isHospitalSectionLocked(getHospitalSection(pathname), status) ? (
            <HospitalLockedSection hospitalId={hospital.id} status={status} />
          ) : (
            <Outlet key={hospital.id} context={outletContext} />
          )}
        </main>
      </div>
    </div>
  )
}

export default HospitalLayout
