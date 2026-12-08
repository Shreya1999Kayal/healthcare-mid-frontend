import type { HospitalReview, HospitalReviewStarFilter } from "../../../types/type/hospitalType/HospitalReview.type"
import type { HospitalApiReview, HospitalReviewSummary } from "../../../types/type/hospitalType/HospitalReview.type" // CHANGED

// Only this hospital's reviews that the admin has approved
export const getPublishedHospitalReviews = (reviews: HospitalReview[], hospitalId: string) =>
  reviews.filter((review) => review.hospitalId === hospitalId && review.status === "approved")

export const filterHospitalReviewsByStars = (reviews: HospitalReview[], filter: HospitalReviewStarFilter) =>
  filter === "all" ? reviews : reviews.filter((review) => review.rating === Number(filter))

// Newest first ("yyyy-mm-dd" strings can be compared directly)
export const sortHospitalReviews = (reviews: HospitalReview[]) => [...reviews].sort((a, b) => b.date.localeCompare(a.date))

// [5, 4, 3] -> "4.0", no reviews -> "0.0"
export const getHospitalAverageRating = (reviews: HospitalReview[]) => {
  if (reviews.length === 0) return "0.0"
  const total = reviews.reduce((sum, review) => sum + review.rating, 0)
  return (total / reviews.length).toFixed(1)
}


// CHANGED: API reviews filtered by the star pill
export const filterHospitalApiReviews = (reviews: HospitalApiReview[], filter: HospitalReviewStarFilter) =>
  filter === "all" ? reviews : reviews.filter((review) => review.rating === Number(filter))

// CHANGED: number shown in each star pill
export const getStarTabCount = (summary: HospitalReviewSummary, filter: HospitalReviewStarFilter) =>
  filter === "all" ? summary.totalReviews : summary.starCounts[filter] ?? 0
