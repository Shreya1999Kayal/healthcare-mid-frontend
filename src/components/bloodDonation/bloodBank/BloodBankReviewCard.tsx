import StarRating from "../../doctor/StarRating"
import BloodBankAvatar from "./BloodBankAvatar"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { formatIsoDate } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import type { BloodBankReviewCardProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankReview.interface"

// CHANGED: API field names (patientName, createdAt) + what was delivered
const BloodBankReviewCard = ({ review }: BloodBankReviewCardProps) => {
  const name = review.reviewerName ?? review.patientName ?? "Reviewer" // CHANGED: camp sends reviewerName

  return (
    <article className={`${bloodBankCardClass} flex flex-col gap-3`}>
      <div className="flex items-center gap-3">
        <BloodBankAvatar name={name} />
        <div>
          <p className="text-sm font-semibold text-blood-navy">{name}</p>
          <p className="text-xs text-blood-muted">
            {formatIsoDate(review.createdAt.slice(0, 10))}
            {review.group ? ` · ${review.group}, ${review.units} unit(s)` : ""} {/* CHANGED */}
          </p>
          {/* CHANGED: camp review only */}
          {review.campTitle && (
            <p className="text-xs text-blood-muted">
              {review.reviewerRole === "bloodBank" ? "Blood bank" : "Donor"} · {review.campTitle}
            </p>
          )}
        </div>
        <span className="ml-auto">
          <StarRating rating={review.rating} />
        </span>
      </div>
      <p className="text-sm text-blood-navy">{review.comment}</p>
    </article>
  )
}

export default BloodBankReviewCard
