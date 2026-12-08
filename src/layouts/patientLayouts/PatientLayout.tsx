import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useParams } from "react-router-dom"

import PatientSidebar from "./PatientSidebar"
import PatientTopbar from "./PatientTopbar"
import PatientNavItem from "../../components/patient/PatientNavItem"
import {
  patientCardClass,
  patientNavLinks,
} from "../../constants/patientConstants/patientDashboard.constants" // CHANGED: patientAccounts + patientNotifications removed
import { patientBloodRequests } from "../../constants/patientConstants/patientCare.constants" // CHANGED: patientFavorites removed
import { emptyPatientProfileForm } from "../../constants/patientConstants/patientProfile.constants" // CHANGED
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { fromBloodRequestValues } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED: fromBookingValues removed
import { toPatientProfileForm } from "../../services/helper/patientHelper/patientProfile.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { getPatientProfileThunk } from "../../store/slice/patient.slice" // CHANGED
import { getUnreadCountThunk } from "../../store/slice/patientNotification.slice" // CHANGED: bell count
import { getSavedFavoriteIdsThunk } from "../../store/slice/patientFavorite.slice" // CHANGED: heart buttons
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientAccount } from "../../types/type/patientType/PatientDashboard.type" // CHANGED: PatientNotification removed
import type {
  PatientBloodRequest,
  PatientBloodRequestValues,
} from "../../types/type/patientType/PatientCare.type" // CHANGED: PatientAppointment, PatientBookingValues removed

// No admin approval for patients: every section opens right away
const PatientLayout = () => {
  const { pathname } = useLocation()
  // CHANGED: :id = logged in user's id (no more sample patients p1, p2...)
  const { id = "" } = useParams()

  const dispatch = useAppDispatch() // CHANGED
  const { user } = useAppSelector((state) => state.auth) // CHANGED: logged in patient account
  const { profile } = useAppSelector((state) => state.patient) // CHANGED: profile from the API
  const { unreadCount } = useAppSelector((state) => state.patientNotification) // CHANGED: bell badge from Redux

  // CHANGED: profiles useState removed (profile is in Redux now)
  // These are still UI only, they move to Redux in the next steps
  const [bloodRequests, setBloodRequests] = useState<PatientBloodRequest[]>(patientBloodRequests)
  // CHANGED: notifications useState removed (Redux now)

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // CHANGED: load the profile + saved ids once (hearts on every page know what is saved)
  useEffect(() => {
    dispatch(getPatientProfileThunk())
    dispatch(getSavedFavoriteIdsThunk())
  }, [dispatch])

  // CHANGED: fresh bell count on every page change (new notifications show without reload)
  useEffect(() => {
    dispatch(getUnreadCountThunk())
  }, [dispatch, pathname])

  // CHANGED: URL id must be the logged in user's id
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

  // CHANGED: until the API answers, show the account name from login
  const patient: PatientAccount = {
    id: user.id,
    profile: profile ? toPatientProfileForm(profile) : { ...emptyPatientProfileForm, name: user.name, email: user.email },
  }

  const outletContext: PatientOutletContext = {
    patient,
    bloodRequests,
    // CHANGED: notifications, onMarkRead, onMarkAllRead removed
    // CHANGED: onSaveProfile removed (Profile page saves through Redux)
    // CHANGED: appointments + book/reschedule/cancel moved to patientAppointment slice
    onRequestBlood: (values: PatientBloodRequestValues) => setBloodRequests((prev) => [fromBloodRequestValues(values), ...prev]),
    onCancelBloodRequest: (requestId: string) =>
      setBloodRequests((prev) => prev.map((item) => (item.id === requestId ? { ...item, status: "cancelled" } : item))),
  }

  return (
    <div className="flex min-h-screen bg-patient-bg">
      <PatientSidebar patient={patient} />

      <div className="flex min-w-0 flex-1 flex-col">
        <PatientTopbar patient={patient} unread={unreadCount} /> {/* CHANGED: count from API */}

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-patient-primary p-2 lg:hidden">
          {patientNavLinks.map(({ label, section, icon }) => (
            <PatientNavItem key={section} label={label} icon={icon} to={patientPath(section, patient.id)} compact />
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
