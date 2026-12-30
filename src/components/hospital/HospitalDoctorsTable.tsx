import { UserMinus } from "lucide-react"
import { hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { getDoctorInitials } from "../../services/helper/hospitalHelper/hospitalDoctor.helper"
import type { HospitalDoctorsTableProps } from "../../types/interface/hospitalInterface/HospitalDoctor.interface"

// CHANGED: real doctor fields; edit + availability removed (hospital can only add / remove)
const HospitalDoctorsTable = ({ doctors, busyId, onRemove }: HospitalDoctorsTableProps) => {
  return (
    <section className={hospitalCardClass}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-215 text-left text-sm">
          <thead>
            <tr className="border-b border-hospital-border text-xs uppercase tracking-wide text-hospital-muted">
              <th className="py-2 font-medium">Doctor</th>
              <th className="py-2 font-medium">Specialisation</th>
              <th className="py-2 font-medium">Experience</th>
              <th className="py-2 font-medium">Fee</th>
              <th className="py-2 font-medium">Contact</th>
              <th className="py-2 font-medium">Added on</th>
              <th className="py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor.id} className="border-b border-hospital-border/60 last:border-0">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    {doctor.photo ? (
                      <img
                        loading="lazy" // CHANGED
                        src={doctor.photo}
                        alt={doctor.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-hospital-bg-soft text-sm font-bold text-hospital-primary-dark">
                        {getDoctorInitials(doctor.name)}
                      </span>
                    )}
                    <div>
                      <p className="font-semibold text-hospital-navy">{doctor.name}</p>
                      <p className="text-xs text-hospital-muted">
                        {doctor.doctorCode} · {doctor.qualification}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3 font-semibold text-hospital-navy">{doctor.specialisation}</td>
                <td className="py-3 text-hospital-navy">{doctor.experience} yrs</td>
                <td className="py-3 font-semibold text-hospital-navy">₹{doctor.inPersonFee}</td>
                <td className="py-3 text-xs text-hospital-muted">
                  <p>{doctor.phone}</p>
                  <p>{doctor.email}</p>
                </td>
                <td className="py-3 text-xs text-hospital-muted">
                  {doctor.addedOn ? new Date(doctor.addedOn).toLocaleDateString("en-IN") : "-"}
                </td>
                <td className="py-3">
                  <button
                    type="button"
                    onClick={() => onRemove(doctor)}
                    disabled={busyId === doctor.id}
                    aria-label={`Remove ${doctor.name}`}
                    className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <UserMinus size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default HospitalDoctorsTable
