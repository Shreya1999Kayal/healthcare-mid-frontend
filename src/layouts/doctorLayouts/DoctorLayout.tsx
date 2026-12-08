import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"
import { toast } from "sonner" // CHANGED

import DoctorSidebar from "./DoctorSidebar"
import DoctorTopbar from "./DoctorTopbar"
import DoctorNavItem from "../../components/doctor/DoctorNavItem"
import LockedSection from "../../components/doctor/LockedSection"
import { ALL_CHAMBERS, doctorCardClass, doctorNavLinks } from "../../constants/doctorConstants/doctorDashboard.constants" // CHANGED: mock doctorChambers + doctorNotifications removed
import { doctorPath, getDoctorSection } from "../../services/helper/doctorHelper/doctorDashboard.helper"
import { isSectionLocked } from "../../services/helper/doctorHelper/doctorApplication.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { getDoctorApplicationThunk, getDoctorChambersThunk, submitDoctorApplicationThunk } from "../../store/slice/doctor.slice" // CHANGED
import { getDoctorUnreadCountThunk } from "../../store/slice/doctorNotification.slice" // CHANGED: bell count
import { toDashboardChambers } from "../../services/helper/doctorHelper/doctorChambers.helper" // CHANGED
import type { DoctorOutletContext } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
// CHANGED: "import type { DoctorNotification }" line removed (not used any more)
import type { ApplicationDocuments, ApplicationFormValues, DoctorAccount } from "../../types/type/doctorType/DoctorApplication.type"

const DoctorLayout = () => {
  const { pathname } = useLocation()
  // :id of the child route = logged in user's id (LoginForm opens /doctorDashboard/dashboard/<user.id>)
  const { id = "" } = useParams()
  const [chamberId, setChamberId] = useState(ALL_CHAMBERS)

  const dispatch = useAppDispatch() // CHANGED
  const { user } = useAppSelector((state) => state.auth) // CHANGED: logged in doctor account
  const { application, isError, chambers } = useAppSelector((state) => state.doctor) // CHANGED: chambers for the topbar
  const { unreadCount } = useAppSelector((state) => state.doctorNotification) // CHANGED: bell badge from Redux
  const applicationStatus = application?.status // CHANGED

  // CHANGED: notifications useState, unread, markRead, markAllRead removed (Redux now)

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // CHANGED: fresh bell count on every page change (new notifications show without reload)
  useEffect(() => {
    dispatch(getDoctorUnreadCountThunk())
  }, [dispatch, pathname])

  // CHANGED: load the real application status once
  useEffect(() => {
    dispatch(getDoctorApplicationThunk())
  }, [dispatch])

  // CHANGED: chambers API needs an approved doctor (backend requireApproval), so load only then
  useEffect(() => {
    if (applicationStatus === "approved") {
      dispatch(getDoctorChambersThunk())
    }
  }, [dispatch, applicationStatus])

  // CHANGED: URL id must be the logged in user's id (no more sample doctors d1, d2...)
  if (!user || user.id !== id) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-doctor-bg p-4">
        <div className={`${doctorCardClass} w-full max-w-md`}>
          <h1 className="text-xl font-bold text-doctor-navy">Doctor not found</h1>
          <p className="mt-1 text-sm text-doctor-muted">You can open only your own doctor dashboard.</p>
          {user && (
            <Link to={doctorPath("dashboard", user.id)} className="mt-4 inline-block text-sm font-semibold text-doctor-primary">
              Go to my dashboard
            </Link>
          )}
        </div>
      </div>
    )
  }

  // CHANGED: wait for the API before deciding which sections are locked
  if (!application) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-doctor-bg p-4">
        <p className="text-sm text-doctor-muted">{isError ?? "Loading your dashboard..."}</p>
      </div>
    )
  }

  // CHANGED: built from the logged in user + the application from the API
  const doctor: DoctorAccount = {
    id: user.id,
    name: user.name,
    speciality: application.details.specialisation,
    image: "", // no photo yet, the avatar shows initials
    registrationNo: application.details.registrationNo,
    rating: 0,
    reviewsCount: 0,
    application,
  }
  const status = application.status

  // CHANGED: sends details + PDFs (POST first time, PUT after rejection -> decided in the thunk)
  const submitApplication = async (details: ApplicationFormValues, documents: ApplicationDocuments) => {
    const response = await dispatch(submitDoctorApplicationThunk({ details, documents }))

    if (submitDoctorApplicationThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      return true
    }
    toast.error(response.payload?.message ?? "Could not send the application.")
    return false
  }

  const outletContext: DoctorOutletContext = {
    doctor,
    chamberId,
    // CHANGED: notifications, onMarkRead, onMarkAllRead removed
    onSubmitApplication: submitApplication,
  }

  return (
    <div className="flex min-h-screen bg-doctor-bg">
      <DoctorSidebar doctor={doctor} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DoctorTopbar
          doctor={doctor}
          chambers={toDashboardChambers(chambers)} // CHANGED: real chambers instead of mock
          chamberId={chamberId}
          unread={unreadCount} // CHANGED: count from API
          onChamberChange={setChamberId}
        />

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-doctor-navy p-2 lg:hidden">
          {doctorNavLinks.map(({ label, section, icon }) => (
            <DoctorNavItem
              key={section}
              label={label}
              icon={icon}
              to={doctorPath(section, doctor.id)}
              locked={isSectionLocked(section, status)}
              compact
            />
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-8">
          {/* Before approval only Application opens; a locked URL typed by hand shows the locked message */}
          {isSectionLocked(getDoctorSection(pathname), status) ? (
            <LockedSection doctorId={doctor.id} status={status} />
          ) : (
            <Outlet key={doctor.id} context={outletContext} />
          )}
        </main>
      </div>
    </div>
  )
}

export default DoctorLayout