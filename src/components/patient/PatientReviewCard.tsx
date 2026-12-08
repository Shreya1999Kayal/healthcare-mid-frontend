import { Trash2 } from "lucide-react"
import StarRating from "../doctor/StarRating"
import PatientStatusBadge from "./PatientStatusBadge"
import { patientCardClass, patientOutlineButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientReviewStatusStyles, patientReviewTargetLabels } from "../../constants/patientConstants/patientCare.constants" // CHANGED
import { getReviewName } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import type { PatientReviewCardProps } from "../../types/interface/patientInterface/PatientReview.interface"

// CHANGED: new file, one of my reviews (delete only while pending)
const PatientReviewCard = ({ review, isDeleting, onDelete }: PatientReviewCardProps) => {
  return (
    <article className={`${patientCardClass} flex flex-col gap-3`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-patient-navy">{getReviewName(review)}</p> {/* CHANGED */}
          <p className="text-xs text-patient-muted">
            {patientReviewTargetLabels[review.targetType]} {/* CHANGED: Doctor / Hospital */}
            {review.targetType === "doctor" && review.specialisation ? ` · ${review.specialisation}` : ""}
            {" "}· {formatPatientDate(review.createdAt.slice(0, 10))}
          </p>
        </div>
        <PatientStatusBadge style={patientReviewStatusStyles[review.status]} />
      </div>

      <StarRating rating={review.rating} />
      <p className="text-sm text-patient-navy">{review.comment}</p>

      {/* CHANGED: admin's reason */}
      {review.status === "rejected" && review.adminNote && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">Reason: {review.adminNote}</p>
      )}

      {review.status === "pending" && (
        <button
          type="button"
          onClick={() => onDelete(review._id)}
          disabled={isDeleting}
          className={`${patientOutlineButtonClass} self-start`}
        >
          <Trash2 size={16} /> {isDeleting ? "Deleting..." : "Delete"}
        </button>
      )}
    </article>
  )
}

export default PatientReviewCard
