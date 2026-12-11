import { useEffect } from "react" // CHANGED: fetch dashboard on open
import { Link, useOutletContext } from "react-router-dom"
import {
  Bell,
  CalendarCheck,
  CalendarClock, // CHANGED
  CircleCheck, // CHANGED
  CircleX, // CHANGED
  Droplet,
  Hospital,
  Stethoscope,
} from "lucide-react"
import PatientStatusBadge from "../../components/patient/PatientStatusBadge"
import PatientSummaryCard from "../../components/patient/PatientSummaryCard"
import {
  patientCardClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass, // CHANGED: empty state button
} from "../../constants/patientConstants/patientDashboard.constants"
import {
  patientAppointmentStatusStyles,
  patientBloodRequestStatusStyles,
} from "../../constants/patientConstants/patientCare.constants"
import { formatNotificationTime, formatPatientDate, patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { isActiveBloodRequest } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED: getNextAppointment / getAppointmentTab not needed, backend sends them
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getPatientDashboardThunk } from "../../store/slice/patientDashboard.slice" // CHANGED
import { getMyNotificationsThunk } from "../../store/slice/patientNotification.slice"
import { getMyBloodRequestsThunk } from "../../store/slice/patientBloodRequest.slice" // CHANGED
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"


const PatientDashboard = () => {
  const { patient } = useOutletContext<PatientOutletContext>() // CHANGED: bloodRequests removed from context
  const { requests: bloodRequests } = useAppSelector((state) => state.patientBloodRequest) // CHANGED: real requests
  const dispatch = useAppDispatch() // CHANGED

  // CHANGED: counts, next and recent come from /patient/dashboard (not worked out from the full list)
  const { stats, nextAppointment, recentAppointments, isLoading, error } = useAppSelector(
    (state) => state.patientDashboard,
  )
  const { notifications, unreadCount } = useAppSelector((state) => state.patientNotification)
  // CHANGED: every time the page opens -> counts are fresh after book / cancel / reschedule
  useEffect(() => {
    dispatch(getPatientDashboardThunk())
    dispatch(getMyNotificationsThunk())
    dispatch(getMyBloodRequestsThunk(false)) // CHANGED: false = normal load (true = 30 s background refresh)
  }, [dispatch])

  const activeRequests = bloodRequests.filter(isActiveBloodRequest)

  const quickLinks = [
    { label: "Book a doctor", to: patientPath("findDoctors", patient.id), icon: Stethoscope },
    { label: "Request blood", to: patientPath("bloodRequests", patient.id), icon: Droplet },
    { label: "Find a hospital", to: patientPath("findHospitals", patient.id), icon: Hospital }, // CHANGED: was "/hospitals"
  ]

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl bg-linear-to-r from-patient-primary to-patient-primary-dark p-6 text-white">
        <p className="text-sm text-white/80">Welcome back</p>
        <h1 className="text-2xl font-extrabold md:text-3xl">{patient.profile.name}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {quickLinks.map(({ label, to, icon: Icon }) => (
            <Link
              key={label}
              to={to}
              className="flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white no-underline hover:bg-white/30"
            >
              <Icon size={16} /> {label}
            </Link>
          ))}
        </div>
      </section>

      {/* CHANGED: loading / error from Redux */}
      {isLoading && <p className="text-sm text-patient-muted">Loading dashboard...</p>}
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {/* CHANGED: 4 appointment counts from the API */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PatientSummaryCard label="Total appointments" value={stats.total} hint="All bookings" icon={CalendarCheck} />
        <PatientSummaryCard label="Upcoming" value={stats.upcoming} hint="Pending or confirmed" icon={CalendarClock} />
        <PatientSummaryCard label="Completed" value={stats.completed} hint="Visits done" icon={CircleCheck} />
        <PatientSummaryCard label="Cancelled" value={stats.cancelled} hint="By you or doctor" icon={CircleX} />
      </div>

      {/* CHANGED: blood + notifications counts moved to a second row (still from outlet context) */}
      <div className="grid gap-4 sm:grid-cols-2">
        <PatientSummaryCard label="Active blood requests" value={activeRequests.length} hint="Waiting, accepted or on the way" icon={Droplet} />
        <PatientSummaryCard label="Unread notifications" value={unreadCount} hint="New updates" icon={Bell} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={`${patientCardClass} flex flex-col gap-3`}>
          <h2 className="text-lg font-bold text-patient-navy">Next appointment</h2>
          {nextAppointment ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-patient-navy">{nextAppointment.doctor ? nextAppointment.doctor.name : "Doctor"}</p>
                  <p className="text-sm text-patient-muted">
                    {nextAppointment.doctor?.specialisation} · {nextAppointment.chamber?.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-patient-primary-dark">
                    {formatPatientDate(nextAppointment.date)} at {nextAppointment.time}
                  </p>
                </div>
                <PatientStatusBadge style={patientAppointmentStatusStyles[nextAppointment.status]} />
              </div>
              <Link to={patientPath("appointments", patient.id)} className={`${patientOutlineButtonClass} self-start`}>
                All appointments
              </Link>
            </>
          ) : stats.total === 0 ? (
            // CHANGED: empty state, never booked
            <>
              <p className="text-sm text-patient-muted">No appointments yet. Book your first visit with a verified doctor.</p>
              <Link to={patientPath("findDoctors", patient.id)} className={`${patientPrimaryButtonClass} self-start`}>
                Find doctors
              </Link>
            </>
          ) : (
            <p className="text-sm text-patient-muted">No upcoming appointment.</p>
          )}
        </section>

        <section className={`${patientCardClass} flex flex-col gap-3`}>
          <h2 className="text-lg font-bold text-patient-navy">Active blood requests</h2>
          {activeRequests.length === 0 ? (
            <p className="text-sm text-patient-muted">No active blood request.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {activeRequests.map((request) => (
                <li key={request.id} className="flex items-center justify-between gap-3 rounded-lg bg-patient-bg px-3 py-2 text-sm">
                  <span className="text-patient-navy">
                    <span className="font-extrabold text-red-600">{request.group}</span> · {request.units} units for{" "}
                    {formatPatientDate(request.requiredBy)} {/* CHANGED: bloodGroup -> group, neededBy -> requiredBy */}
                  </span>
                  <PatientStatusBadge style={patientBloodRequestStatusStyles[request.status]} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* CHANGED: new, last 5 appointments from the API */}
      <section className={`${patientCardClass} flex flex-col gap-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-patient-navy">Recent appointments</h2>
          <Link to={patientPath("appointments", patient.id)} className="text-sm font-semibold text-patient-primary-dark">
            View all
          </Link>
        </div>
        {recentAppointments.length === 0 ? (
          <p className="text-sm text-patient-muted">No appointments yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {recentAppointments.map((appointment) => (
              <li key={appointment.id} className="flex items-center justify-between gap-3 rounded-lg bg-patient-bg px-3 py-2 text-sm">
                <span className="text-patient-navy">
                  <span className="font-semibold">{appointment.doctor ? appointment.doctor.name : "Doctor"}</span>
                  {" · "}
                  {appointment.chamber?.name}
                  {" · "}
                  {formatPatientDate(appointment.date)} at {appointment.time}
                </span>
                <PatientStatusBadge style={patientAppointmentStatusStyles[appointment.status]} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={`${patientCardClass} flex flex-col gap-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-patient-navy">Recent notifications</h2>
          <Link to={patientPath("notifications", patient.id)} className="text-sm font-semibold text-patient-primary-dark">
            See all
          </Link>
        </div>
        {notifications.length === 0 ? (
          <p className="text-sm text-patient-muted">No notifications yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {notifications.slice(0, 3).map((notification) => (
              <li key={notification.id} className="flex items-start gap-3 text-sm">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${!notification.isRead ? "bg-patient-primary" : "bg-slate-300"}`} />
                <span className="text-patient-navy">
                  {notification.message}{" "}
                  <span className="text-xs text-patient-muted">· {formatNotificationTime(notification.createdAt)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default PatientDashboard
