import { PenLine } from "lucide-react"
import { patientCardClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getReviewName, getReviewSourceId } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import type { PatientReviewAppointmentCardProps } from "../../types/interface/patientInterface/PatientReview.interface"

// one completed appointment / delivered blood request that can be reviewed
const PatientReviewAppointmentCard = ({ appointment, onWrite }: PatientReviewAppointmentCardProps) => {
  const isBlood = Boolean(appointment.bloodRequestId) // CHANGED: blood bank or hospital that delivered blood
  const isDonor = appointment.targetType === "donor"

  return (
    <article className={`${patientCardClass} flex flex-col gap-3`}>
      <div>
        <p className="font-bold text-patient-navy">{getReviewName(appointment)}</p>
        <p className="text-xs text-patient-muted">
          {/* CHANGED: blood bank shows what was delivered */}
          {isDonor
            ? `Donation from ${getReviewName(appointment)}`
            : isBlood
            ? `${appointment.group} · ${appointment.units} unit(s)`
            : appointment.targetType === "hospital"
              ? `Saw ${appointment.doctorName}`
              : appointment.specialisation}
        </p>
      </div>
      <p className="text-sm text-patient-navy">
        {/* CHANGED */}
        {isDonor
          ? `Donated on ${formatPatientDate(appointment.date)}`
          : isBlood
          ? `Delivered on ${formatPatientDate(appointment.date)}`
          : `Visited on ${formatPatientDate(appointment.date)}, ${appointment.time}`}
      </p>
      <button
        type="button"
        onClick={() => onWrite(getReviewSourceId(appointment), appointment.targetType)} // CHANGED
        className={`${patientPrimaryButtonClass} self-start`}
      >
        <PenLine size={16} /> Write review
      </button>
    </article>
  )
}

export default PatientReviewAppointmentCard
