import StarRating from "../../doctor/StarRating"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import type { BloodBankRatingSummaryProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankReview.interface"

// CHANGED: numbers from the backend summary (not counted from a mock list)
const BloodBankRatingSummary = ({ summary }: BloodBankRatingSummaryProps) => {
  return (
    <section className={`${bloodBankCardClass} grid gap-6 md:grid-cols-[12rem_1fr]`}>
      <div className="flex flex-col items-center justify-center text-center">
        <p className="text-5xl font-extrabold text-blood-navy">{summary.averageRating.toFixed(1)}</p>
        <StarRating rating={summary.averageRating} size={18} />
        <p className="mt-1 text-sm text-blood-muted">{summary.totalReviews} reviews</p>
      </div>

      <ul className="flex flex-col gap-2">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = summary.starCounts[String(star)] ?? 0 // CHANGED
          const percent = summary.totalReviews === 0 ? 0 : (count / summary.totalReviews) * 100 // CHANGED

          return (
            <li key={star} className="flex items-center gap-3 text-sm">
              <span className="w-12 font-semibold text-blood-navy">{star} star</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-blood-bg-soft">
                <span className="block h-full rounded-full bg-amber-400" style={{ width: `${percent}%` }} />
              </span>
              <span className="w-6 text-right text-blood-muted">{count}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default BloodBankRatingSummary
