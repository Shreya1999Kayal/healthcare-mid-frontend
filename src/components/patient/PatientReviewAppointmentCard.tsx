import { PenLine } from "lucide-react"
import { patientCardClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getReviewName } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import type { PatientReviewAppointmentCardProps } from "../../types/interface/patientInterface/PatientReview.interface"

// one completed appointment that can be reviewed (doctor or hospital)
const PatientReviewAppointmentCard = ({ appointment, onWrite }: PatientReviewAppointmentCardProps) => {
  return (
    <article className={`${patientCardClass} flex flex-col gap-3`}>
      <div>
        <p className="font-bold text-patient-navy">{getReviewName(appointment)}</p> {/* CHANGED */}
        {/* CHANGED: hospital card shows which doctor was seen */}
        <p className="text-xs text-patient-muted">
          {appointment.targetType === "hospital" ? `Saw ${appointment.doctorName}` : appointment.specialisation}
        </p>
      </div>
      <p className="text-sm text-patient-navy">
        Visited on {formatPatientDate(appointment.date)}, {appointment.time}
      </p>
      <button
        type="button"
        onClick={() => onWrite(appointment.appointmentId, appointment.targetType)} // CHANGED
        className={`${patientPrimaryButtonClass} self-start`}
      >
        <PenLine size={16} /> Write review
      </button>
    </article>
  )
}

export default PatientReviewAppointmentCard
