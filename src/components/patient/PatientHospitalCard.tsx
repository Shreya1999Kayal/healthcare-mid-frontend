import { Link } from "react-router-dom"
import { BedDouble, Building2, MapPin, Siren } from "lucide-react"
import { patientCardClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { joinOrDash } from "../../services/helper/patientHelper/patientDoctor.helper"
import PatientSaveButton from "./PatientSaveButton" // CHANGED
import type { PatientHospitalCardProps } from "../../types/interface/patientInterface/PatientHospital.interface"

// CHANGED: new file, one verified hospital on the Find Hospitals list
const PatientHospitalCard = ({ hospital, patientId }: PatientHospitalCardProps) => {
  return (
    <div className={`${patientCardClass} flex flex-col gap-4`}>
      <div className="flex items-start gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-patient-bg text-patient-primary">
          <Building2 size={26} />
        </div>
        <div className="min-w-0 flex-1"> {/* CHANGED: flex-1 */}
          <h3 className="truncate text-base font-bold text-patient-navy">{hospital.name}</h3>
          <p className="truncate text-sm text-patient-primary">
            {hospital.hospitalType} · {hospital.ownership}
          </p>
          {hospital.emergency && (
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">
              <Siren size={12} /> 24x7 Emergency
            </span>
          )}
        </div>
        <PatientSaveButton favoriteType="hospital" itemId={hospital.id} /> {/* CHANGED */}
      </div>

      <div className="flex flex-col gap-1.5 text-sm text-patient-muted">
        <span className="flex items-center gap-2">
          <MapPin size={15} /> {hospital.address}, {hospital.city}
        </span>
        <span className="flex items-center gap-2">
          <BedDouble size={15} /> {hospital.freeBeds} free beds
        </span>
        <span className="line-clamp-2">Departments: {joinOrDash(hospital.departments)}</span>
      </div>

      <Link to={`${patientPath("findHospitals", patientId)}/hospital/${hospital.id}`} className={`${patientPrimaryButtonClass} mt-auto`}>
        View hospital
      </Link>
    </div>
  )
}

export default PatientHospitalCard
