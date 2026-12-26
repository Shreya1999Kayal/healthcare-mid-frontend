import { Link } from "react-router-dom"
import { CalendarCheck, CalendarClock, MapPin } from "lucide-react"
import PatientStatusBadge from "./PatientStatusBadge"
import {
  patientCardClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { patientFollowUpStatusStyles } from "../../constants/patientConstants/patientCare.constants"
import { formatPatientDate, patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getFollowUpDaysLeft, getFollowUpTab } from "../../services/helper/patientHelper/patientCare.helper"
import type { PatientFollowUpCardProps } from "../../types/interface/patientInterface/PatientFollowUp.interface"

// CHANGED: new file, one follow-up set by the doctor
const PatientFollowUpCard = ({ followUp, patientId, onViewPrescription }: PatientFollowUpCardProps) => {
  const tab = getFollowUpTab(followUp)

  return (
    <article className={`${patientCardClass} flex flex-col gap-3`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-patient-navy">{followUp.doctor ? followUp.doctor.name : "Doctor removed"}</p>
          <p className="text-sm text-patient-muted">{followUp.doctor ? followUp.doctor.specialisation : ""}</p>
        </div>
        <PatientStatusBadge style={patientFollowUpStatusStyles[tab]} />
      </div>

      <p className="flex items-center gap-2 text-sm text-patient-navy">
        <MapPin size={16} className="text-patient-primary" />
        {followUp.chamber ? followUp.chamber.name : "Chamber removed"}
        {followUp.chamber?.room && ` · Room ${followUp.chamber.room}`}
      </p>

      <p className="text-sm text-patient-muted">
        Last visit {formatPatientDate(followUp.visitDate)} · <span className="font-semibold">Diagnosis:</span>{" "}
        {followUp.diagnosis}
      </p>

      {/* follow-up date + days left (red when late) */}
      <p className="flex items-center gap-2 text-sm text-patient-navy">
        <CalendarClock size={16} className="text-patient-primary" />
        Follow-up on <span className="font-semibold">{formatPatientDate(followUp.followUpDate)}</span>
        {tab !== "booked" && tab !== "done" && ( // CHANGED: no "days late" when done
          <span className={tab === "overdue" ? "font-semibold text-red-600" : "text-patient-muted"}>
            · {getFollowUpDaysLeft(followUp.followUpDate)}
          </span>
        )}
      </p>

      {followUp.isBooked && (
        <p className="flex items-center gap-2 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          <CalendarCheck size={16} /> Booked for {formatPatientDate(followUp.bookedDate)} at {followUp.bookedTime}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {/* not booked -> same booking flow as Find Doctors */}
        {tab !== "done" && !followUp.isBooked && followUp.doctor && ( // CHANGED: no Book button when done
          <Link
            to={`${patientPath("findDoctors", patientId)}/doctor/${followUp.doctor.id}`}
            className={patientPrimaryButtonClass}
          >
            Book follow-up
          </Link>
        )}
        {/* CHANGED: a real prescription always has 1+ medicine; none = only consultation notes, nothing to view */}
        {followUp.medicines.length > 0 && (
          <button type="button" onClick={() => onViewPrescription(followUp.id)} className={patientOutlineButtonClass}>
            View prescription
          </button>
        )}
      </div>
    </article>
  )
}

export default PatientFollowUpCard
