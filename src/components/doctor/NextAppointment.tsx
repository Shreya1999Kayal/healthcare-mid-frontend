import { Link, useParams } from "react-router-dom"
import type { NextAppointmentProps } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import { doctorPath } from "../../services/helper/doctorHelper/doctorDashboard.helper" // CHANGED


const NextAppointment = ({ appointment }: NextAppointmentProps) => { // CHANGED: no chambers prop
  const { id = "" } = useParams()
  return (
    <section className="rounded-2xl bg-linear-to-br from-doctor-navy to-doctor-primary-dark p-5 text-white shadow-md shadow-doctor-navy/20">
      <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Next appointment</p>

      {appointment ? (
        <>
          <h2 className="mt-2 text-xl font-bold">{appointment.patient}</h2>
          <p className="text-sm text-white/80">{appointment.reason}</p> {/* CHANGED: age/gender removed */}
          <p className="mt-3 text-sm text-white/80">{appointment.time}</p> {/* CHANGED: mode removed */}
          <p className="text-sm text-white/80">{appointment.chamberName}</p> {/* CHANGED */}
          <Link
            to={`${doctorPath("consultations", id)}?appointment=${appointment.id}`}
            className="mt-4 inline-block rounded-md bg-white px-4 py-2 text-sm font-semibold text-doctor-navy no-underline hover:bg-doctor-bg"
          >
            Start consultation
          </Link>
        </>
      ) : (
        <p className="mt-2 text-sm text-white/80">No patients waiting right now.</p>
      )}
    </section>
  )
}

export default NextAppointment