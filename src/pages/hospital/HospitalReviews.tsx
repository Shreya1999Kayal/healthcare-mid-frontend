import { useEffect } from "react"
import { MessageSquare, Star } from "lucide-react"
import HospitalReviewCard from "../../components/hospital/HospitalReviewCard"
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import { hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { hospitalReviewStarTabs } from "../../constants/hospitalConstants/hospitalReview.constants"
import { filterHospitalApiReviews, getStarTabCount } from "../../services/helper/hospitalHelper/hospitalReview.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getHospitalReviewsThunk, setReviewStars } from "../../store/slice/hospitalReview.slice"

// CHANGED: API instead of mock data, no useState (all in hospitalReview.slice)
// backend sends only this hospital's approved reviews
const HospitalReviews = () => {
  const dispatch = useAppDispatch()
  const { reviews, summary, stars, isLoading, isError } = useAppSelector((state) => state.hospitalReview)

  // CHANGED: fresh list every time the page opens
  useEffect(() => {
    dispatch(getHospitalReviewsThunk())
  }, [dispatch])

  const shownReviews = filterHospitalApiReviews(reviews, stars)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Reviews</h1>
        <p className="text-sm text-hospital-muted">
          Reviews appear here after the admin approves them. They can't be edited or deleted.
        </p>
      </div>

      {isError && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{isError}</p>}

      {/* CHANGED: numbers from the backend summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <HospitalSummaryCard
          label="Average rating"
          value={summary.averageRating.toFixed(1)}
          hint="Out of 5"
          icon={Star}
        />
        <HospitalSummaryCard label="Total reviews" value={summary.totalReviews} hint="Published reviews" icon={MessageSquare} />
      </div>

      <div className="flex flex-wrap gap-2">
        {hospitalReviewStarTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setReviewStars(option.value))} // CHANGED: Redux instead of useState
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              stars === option.value
                ? "bg-hospital-primary text-white"
                : "border border-hospital-border bg-white text-hospital-navy hover:bg-hospital-bg"
            }`}
          >
            {option.label} ({getStarTabCount(summary, option.value)})
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading...</p>
      ) : shownReviews.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>
          {reviews.length === 0 ? "No approved reviews yet." : "No reviews here."}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownReviews.map((review) => (
            <HospitalReviewCard key={review._id} review={review} />
          ))}
        </div>
      )}
    </div>
  )
}

export default HospitalReviews
