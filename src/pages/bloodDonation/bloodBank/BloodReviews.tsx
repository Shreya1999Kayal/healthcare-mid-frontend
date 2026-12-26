import { useEffect } from "react" // CHANGED: useState removed
import { reviewStarTabs } from "../../../constants/blood/bloodBankConstants/bloodBankReview.constants"
import { filterReviewsByStars, getBloodStarTabCount } from "../../../services/helper/blood/bloodBankHelper/bloodBankReview.helper"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { getBloodBankReviewsThunk, setBloodReviewStars } from "../../../store/slice/bloodBankReview.slice" // CHANGED
import BloodBankRatingSummary from "../../../components/bloodDonation/bloodBank/BloodBankRatingSummary"
import BloodBankFilterTabs from "../../../components/bloodDonation/bloodBank/BloodBankFilterTabs"
import BloodBankEmptyState from "../../../components/bloodDonation/bloodBank/BloodBankEmptyState"
import BloodBankReviewCard from "../../../components/bloodDonation/bloodBank/BloodBankReviewCard"
import { setCampReviewTab } from "../../../store/slice/campReview.slice" // CHANGED
import { campReviewTabs } from "../../../constants/blood/campConstants/campReview.constants" // CHANGED
import CampReviewSection from "../../../components/bloodDonation/bloodCamp/CampReviewSection" // CHANGED
import type { ReviewStarFilter } from "../../../types/type/blood/bloodBankType/BloodBankReview.type"

// CHANGED: API instead of mock data, no useState (all in bloodBankReview.slice)
// backend sends only this bank's / camp's approved reviews
const BloodReviews = () => {
  const dispatch = useAppDispatch()
  const { reviews, summary, stars, isLoading, isError } = useAppSelector((state) => state.bloodBankReview)
  const { user } = useAppSelector((state) => state.auth) // CHANGED
  const { tab } = useAppSelector((state) => state.campReview) // CHANGED
  const isCamp = user?.role === "camp" // CHANGED
  const showWriteTab = !isCamp && tab === "camps" // CHANGED: only a blood bank writes camp reviews

  // CHANGED: fresh list every time the page opens
  useEffect(() => {
    dispatch(getBloodBankReviewsThunk())
  }, [dispatch])

  const shownReviews = filterReviewsByStars(reviews, stars)
  const tabs = reviewStarTabs.map((tab) => ({ ...tab, count: getBloodStarTabCount(summary, tab.value) })) // CHANGED

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Reviews</h1>
        <p className="text-sm text-blood-muted">
          Reviews appear here after the admin approves them. They can't be edited or deleted.
        </p>
      </div>

      {/* CHANGED: About me | Review camps (blood bank only) */}
      {!isCamp && (
        <BloodBankFilterTabs options={campReviewTabs} value={tab} onChange={(value) => dispatch(setCampReviewTab(value))} />
      )}

      {showWriteTab ? <CampReviewSection role="bloodBank" /> : (
      <>
      {/* CHANGED */}
      {isError && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{isError}</p>}

      <BloodBankRatingSummary summary={summary} /> {/* CHANGED */}

      <BloodBankFilterTabs
        options={tabs}
        value={stars}
        onChange={(value: ReviewStarFilter) => dispatch(setBloodReviewStars(value))} // CHANGED
      />

      {isLoading ? (
        <p className="text-center text-sm text-blood-muted">Loading...</p>
      ) : shownReviews.length === 0 ? (
        <BloodBankEmptyState
          title="No reviews here"
          message={
            reviews.length > 0
              ? "Try another star filter."
              : isCamp
                ? "Approved donor and blood bank reviews will show here." // CHANGED
                : "Approved patient reviews will show here."
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownReviews.map((review) => (
            <BloodBankReviewCard key={review._id} review={review} />
          ))}
        </div>
      )}
      </>
      )}
    </div>
  )
}

export default BloodReviews
