import type {
  BloodBankReview,
  BloodBankReviewSummary,
  ReviewStarFilter,
} from "../../../../types/type/blood/bloodBankType/BloodBankReview.type"

// CHANGED: getPublishedBankReviews, sortNewestFirst, getBloodBankAverage removed
// (backend sends only approved reviews, newest first, with the average)

export const filterReviewsByStars = (reviews: BloodBankReview[], filter: ReviewStarFilter) =>
  filter === "all" ? reviews : reviews.filter((review) => review.rating === Number(filter))

// CHANGED: number shown in each star pill
export const getBloodStarTabCount = (summary: BloodBankReviewSummary, filter: ReviewStarFilter) =>
  filter === "all" ? summary.totalReviews : summary.starCounts[filter] ?? 0
