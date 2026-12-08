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
import { getHospitalUnreadCountThunk } from "../../store/slice/hospitalNotification.slice" // CHANGED: bell count
import type { HospitalOutletContext } from "../../types/interface/hospitalInterface/HospitalDashboard.interface"
// CHANGED: "import type { HospitalNotification }" line removed
import type { HospitalAccount, VerificationDocuments, VerificationFormValues } from "../../types/type/hospitalType/HospitalVerification.type" // CHANGED

const HospitalLayout = () => {
  const { pathname } = useLocation()
  // :id of the child route = logged in user's id (LoginForm opens /hospitalDashboard/dashboard/<user.id>)
  const { id = "" } = useParams()

  const dispatch = useAppDispatch() // CHANGED
  const { user } = useAppSelector((state) => state.auth) // CHANGED: logged in hospital account
  const { verification, isError } = useAppSelector((state) => state.hospital) // CHANGED: from the API, not mock data
  const { unreadCount } = useAppSelector((state) => state.hospitalNotification) // CHANGED: bell badge from Redux

  // CHANGED: notifications useState, unread, markRead, markAllRead removed (Redux now)

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // CHANGED: load the real verification status once
  useEffect(() => {
    dispatch(getHospitalVerificationThunk())
  }, [dispatch])

  // CHANGED: fresh bell count on every page change (new notifications show without reload)
  useEffect(() => {
    dispatch(getHospitalUnreadCountThunk())
  }, [dispatch, pathname])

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
    // CHANGED: notifications, onMarkRead, onMarkAllRead removed
    onSubmitVerification: submitVerification,
  }

  return (
    <div className="flex min-h-screen bg-hospital-bg">
      <HospitalSidebar hospital={hospital} />

      <div className="flex min-w-0 flex-1 flex-col">
        <HospitalTopbar hospital={hospital} unread={unreadCount} /> {/* CHANGED: count from API */}

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-hospital-primary p-2 lg:hidden">
          {hospitalNavLinks.map(({ label, section, icon }) => (
            <HospitalNavItem
              key={section}
              label={label}
              icon={icon}
              to={hospitalPath(section, hospital.id)}
              locked={isHospitalSectionLocked(section, status)}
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