import { Link } from "react-router-dom"
// CHANGED: added Mail and Phone icons
import { BriefcaseMedical, IndianRupee, Languages, Mail, MapPin, Phone, Star } from "lucide-react"
import PatientAvatar from "./PatientAvatar"
import PatientSaveButton from "./PatientSaveButton" // CHANGED
import { patientCardClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { formatPatientFee, getRatingText, joinOrDash } from "../../services/helper/patientHelper/patientDoctor.helper"
import type { PatientDoctorCardProps } from "../../types/interface/patientInterface/PatientDoctor.interface"

// CHANGED: new file, one verified doctor on the Find Doctors list
const PatientDoctorCard = ({ doctor, patientId }: PatientDoctorCardProps) => {
  return (
    <div className={`${patientCardClass} flex flex-col gap-4`}>
      <div className="flex items-center gap-3">
        {doctor.photo ? (
          <img
            loading="lazy" // CHANGED
            src={doctor.photo}
            alt={doctor.name}
            className="h-14 w-14 shrink-0 rounded-full object-cover"
          />
        ) : (
          <PatientAvatar name={doctor.name} className="h-14 w-14" />
        )}
        <div className="min-w-0 flex-1"> {/* CHANGED: flex-1 so the heart goes to the right */}
          <h3 className="truncate text-base font-bold text-patient-navy">Dr. {doctor.name}</h3>
          <p className="truncate text-sm text-patient-primary">{doctor.specialisation}</p>
          <p className="truncate text-xs text-patient-muted">{doctor.qualification}</p>
        </div>
        <PatientSaveButton favoriteType="doctor" itemId={doctor.id} /> {/* CHANGED */}
      </div>

      <div className="flex flex-col gap-1.5 text-sm text-patient-muted">
        <span className="flex items-center gap-2"> {/* CHANGED: rating */}
          <Star size={15} className="fill-amber-400 text-amber-400" /> {getRatingText(doctor.averageRating, doctor.totalReviews)}
        </span>
        <span className="flex items-center gap-2">
          <BriefcaseMedical size={15} /> {doctor.experience} years experience
        </span>
        <span className="flex items-center gap-2">
          <MapPin size={15} /> {joinOrDash(doctor.cities)}
        </span>
        <span className="flex items-center gap-2">
          <Languages size={15} /> {joinOrDash(doctor.languages)}
        </span>
        <span className="flex items-center gap-2">
          <IndianRupee size={15} /> In-person {formatPatientFee(doctor.inPersonFee)}
        </span>

        {/* CHANGED: shown only when the doctor turned it on in Settings */}
        {doctor.phone && (
          <span className="flex items-center gap-2">
            <Phone size={15} /> {doctor.phone}
          </span>
        )}
        {doctor.email && (
          <span className="flex items-center gap-2 break-all">
            <Mail size={15} className="shrink-0" /> {doctor.email}
          </span>
        )}
      </div>

      <Link to={`${patientPath("findDoctors", patientId)}/doctor/${doctor.id}`} className={`${patientPrimaryButtonClass} mt-auto`}>
        View profile and slots
      </Link>
    </div>
  )
}

export default PatientDoctorCard
