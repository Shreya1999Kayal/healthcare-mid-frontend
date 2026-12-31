import DoctorAvatar from "./DoctorAvatar"
import { doctorCardClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { formatIsoDate } from "../../services/helper/doctorHelper/doctorDashboard.helper"
import type { PatientSummaryProps } from "../../types/interface/doctorInterface/DoctorConsultations.interface"

// CHANGED: patient profile + past visits from the API
const PatientSummary = ({ detail }: PatientSummaryProps) => {
  const { patient, appointment, pastVisits } = detail

  const info = [
    { label: "Age", value: patient.age ? `${patient.age} yrs` : "—" },
    { label: "Gender", value: patient.gender || "—" },
    { label: "Blood group", value: patient.bloodGroup || "—" },
    { label: "Phone", value: patient.phone || "—" },
  ]

  return (
    <section className={doctorCardClass}>
      <div className="flex flex-wrap items-center gap-4">
        {/* CHANGED: real patient photo, the first letter shows when there is none */}
        <DoctorAvatar name={patient.name} image={patient.photo} className="h-14 w-14" />
        <div>
          <h2 className="text-xl font-bold text-doctor-navy">{patient.name}</h2>
          <p className="text-sm text-doctor-muted">
            {appointment.reason || "General visit"} · {appointment.time} · {appointment.chamberName}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {info.map((item) => (
          <div key={item.label} className="rounded-xl bg-doctor-bg p-3">
            <p className="text-xs text-doctor-muted">{item.label}</p>
            <p className="text-sm font-semibold capitalize text-doctor-navy">{item.value}</p>
          </div>
        ))}
      </div>

      <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-doctor-muted">Past visits</h3>
      {pastVisits.length === 0 ? (
        <p className="text-sm text-doctor-muted">First visit with you.</p>
      ) : (
        <ul className="divide-y divide-doctor-border">
          {pastVisits.map((visit) => (
            <li key={visit.id} className="py-2.5">
              <p className="text-sm font-semibold text-doctor-navy">
                {formatIsoDate(visit.date)} · {visit.diagnosis || visit.reason || "Visit"}
              </p>
              {visit.symptoms && <p className="text-xs text-doctor-muted">{visit.symptoms}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default PatientSummary