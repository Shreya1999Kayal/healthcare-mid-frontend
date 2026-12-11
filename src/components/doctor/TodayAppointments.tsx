import { Link, useParams } from "react-router-dom"

import StatusBadge from "./StatusBadge"
import type { TodayAppointmentsProps } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import { doctorCardClass } from "../../constants/doctorConstants/doctorDashboard.constants"
// CHANGED: getChamberName import removed
import { doctorPath } from "../../services/helper/doctorHelper/doctorDashboard.helper"

const TodayAppointments = ({ appointments }: TodayAppointmentsProps) => { // CHANGED: no chambers prop
  const { id = "" } = useParams()
  return (
    <section className={doctorCardClass}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-doctor-navy">Today's appointments</h2>
        <Link to={doctorPath("appointments", id)} className="text-sm font-semibold text-doctor-primary-dark no-underline hover:underline">
          View all
        </Link>
      </div>

      {appointments.length === 0 ? (
        <p className="text-sm text-doctor-muted">No appointments today.</p>
      ) : (
        <ul className="divide-y divide-doctor-border">
          {appointments.map((appointment) => (
            <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-4">
                <span className="w-20 shrink-0 text-sm font-semibold text-doctor-navy">{appointment.time}</span>
                <div>
                  <p className="font-semibold text-doctor-navy">{appointment.patient}</p> {/* CHANGED: age/gender not in API */}
                  <p className="text-xs text-doctor-muted">
                    {appointment.reason} · {appointment.chamberName} {/* CHANGED: name from API, mode removed */}
                  </p>
                </div>
              </div>
              <StatusBadge status={appointment.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default TodayAppointments