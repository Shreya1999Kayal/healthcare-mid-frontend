import { Link } from "react-router-dom"
import { Clock, MapPin, Phone, Stethoscope, UserRound } from "lucide-react"
import PatientAvatar from "./PatientAvatar"
import { patientCardClass, patientOutlineButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { formatPatientFee } from "../../services/helper/patientHelper/patientDoctor.helper"
import type { PatientHospitalDepartmentsProps } from "../../types/interface/patientInterface/PatientHospital.interface"

// CHANGED: new file, Departments tab of the hospital details page
const PatientHospitalDepartments = ({ hospital, patientId }: PatientHospitalDepartmentsProps) => {
  if (hospital.departmentList.length === 0) {
    return <div className={`${patientCardClass} text-center text-sm text-patient-muted`}>No departments yet.</div>
  }

  return (
    <div className="flex flex-col gap-6">
      {hospital.departmentList.map((department) => {
        // department name and doctor specialisation use the same names ("ENT" = "ENT")
        const doctors = hospital.doctors.filter((doctor) => doctor.specialisation === department.name)

        const details = [
          { label: "Head doctor", value: department.head, icon: UserRound },
          { label: "OPD timings", value: department.opdTimings, icon: Clock },
          { label: "Floor", value: department.floor, icon: MapPin },
          { label: "Phone", value: department.phone || hospital.phone, icon: Phone }, // empty = main number
        ]

        return (
          <section key={department.id} className={`${patientCardClass} flex flex-col gap-5`}>
            {/* Name */}
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-patient-bg text-patient-primary">
                <Stethoscope size={22} />
              </span>
              <div>
                <h2 className="text-xl font-bold text-patient-navy">{department.name}</h2>
                <p className="text-sm text-patient-muted">
                  {doctors.length} doctor(s) · {department.services.length} service(s)
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 gap-4 rounded-xl bg-patient-bg p-4 sm:grid-cols-2 xl:grid-cols-4">
              {details.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon size={18} className="mt-0.5 shrink-0 text-patient-primary" />
                  <div className="min-w-0">
                    <p className="text-xs text-patient-muted">{label}</p>
                    <p className="text-sm font-semibold text-patient-navy">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Services */}
            {department.services.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-bold text-patient-navy">Services</h3>
                <div className="flex flex-wrap gap-2">
                  {department.services.map((service) => (
                    <span key={service} className="rounded-full border border-patient-border px-3 py-1 text-xs font-semibold text-patient-primary-dark">
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Doctors of this department */}
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-bold text-patient-navy">Doctors in {department.name}</h3>
              {doctors.length === 0 ? (
                <p className="text-sm text-patient-muted">No doctor from this department is on Seva yet.</p>
              ) : (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {doctors.map((doctor) => (
                    <div key={doctor.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-patient-border p-3">
                      {doctor.photo ? (
                        <img
                          loading="lazy" // CHANGED
                          src={doctor.photo}
                          alt={doctor.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <PatientAvatar name={doctor.name} className="h-12 w-12" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-patient-navy">Dr. {doctor.name}</p>
                        <p className="text-xs text-patient-muted">
                          {doctor.qualification} · {doctor.experience} yrs · Fee {formatPatientFee(doctor.inPersonFee)}
                        </p>
                      </div>
                      <Link to={`${patientPath("findDoctors", patientId)}/doctor/${doctor.id}`} className={patientOutlineButtonClass}>
                        View slots
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default PatientHospitalDepartments
