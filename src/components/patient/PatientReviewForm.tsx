import { Star } from "lucide-react"
import PatientFormField from "./PatientFormField"
import {
  patientCardClass,
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { PATIENT_REVIEW_MAX } from "../../constants/patientConstants/patientCare.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getReviewName } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import type { FormEvent } from "react"
import type { PatientReviewFormProps } from "../../types/interface/patientInterface/PatientReview.interface"

// CHANGED: no useState - values / errors come from Redux, one appointment (no "what are you reviewing" select)
const PatientReviewForm = ({ appointment, values, errors, isSaving, onChange, onSubmit, onCancel }: PatientReviewFormProps) => {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={submit} className={`${patientCardClass} flex flex-col gap-4`} noValidate>
      <div>
        <h2 className="text-lg font-bold text-patient-navy">Review {getReviewName(appointment)}</h2> {/* CHANGED */}
        <p className="text-sm text-patient-muted">
          {/* CHANGED: blood bank shows group + units + delivered date */}
          {appointment.targetType === "donor"
            ? `Donation on ${formatPatientDate(appointment.date)}`
            : appointment.bloodRequestId // CHANGED: blood bank or hospital that delivered blood
            ? `${appointment.group} · ${appointment.units} unit(s) · delivered on ${formatPatientDate(appointment.date)}`
            : `${appointment.targetType === "hospital" ? appointment.doctorName : appointment.specialisation} · visit on ${formatPatientDate(appointment.date)}, ${appointment.time}`}
        </p>
      </div>

      <div className="flex flex-col gap-1 text-sm">
        <span className="font-semibold text-patient-navy">
          Rating <span className="text-red-600">*</span>
        </span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} star`}
              onClick={() => onChange({ name: "rating", value: star })}
            >
              <Star size={28} className={star <= values.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"} />
            </button>
          ))}
        </div>
        {errors.rating && <span className="text-xs font-semibold text-red-600">{errors.rating}</span>}
      </div>

      <PatientFormField label="Your review" required error={errors.comment}>
        <textarea
          rows={4}
          maxLength={PATIENT_REVIEW_MAX}
          value={values.comment}
          onChange={(e) => onChange({ name: "comment", value: e.target.value })}
          placeholder="Tell others about your experience"
          className={patientFieldClass}
        />
      </PatientFormField>
      {/* CHANGED: character count */}
      <p className="-mt-3 text-right text-xs text-patient-muted">
        {values.comment.length}/{PATIENT_REVIEW_MAX}
      </p>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className={patientOutlineButtonClass} disabled={isSaving}>
          Cancel
        </button>
        <button type="submit" className={patientPrimaryButtonClass} disabled={isSaving}>
          {isSaving ? "Submitting..." : "Submit for approval"}
        </button>
      </div>
    </form>
  )
}

export default PatientReviewForm
