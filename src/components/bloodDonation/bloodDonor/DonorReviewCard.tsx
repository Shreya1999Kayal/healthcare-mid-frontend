import { Star } from "lucide-react"
import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { formatDonorDate } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import type { DonorReview } from "../../../types/type/blood/donorType/DonorReview.type"

const DonorReviewCard = ({ review }: { review: DonorReview }) => (
  <article className={`${donorCardClass} flex flex-col gap-3`}>
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-bold text-blood-navy">{review.patientName}</h2>
      <span className="flex items-center gap-1 text-sm font-semibold text-amber-600">
        <Star size={16} fill="currentColor" /> {review.rating}/5
      </span>
    </div>
    <p className="text-sm text-blood-navy">{review.comment}</p>
    <time className="text-xs text-blood-muted" dateTime={review.reviewedOn}>
      {formatDonorDate(review.reviewedOn.slice(0, 10))}
    </time>
  </article>
)

export default DonorReviewCard
