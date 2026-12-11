import type { DoctorReview, RatingBreakdownRow, ReviewSort, ReviewStarFilter } from "../../../types/type/doctorType/DoctorReviews.type"

// CHANGED: getVerifiedReviews + getPublishedReviews removed,
// the backend sends only this doctor's approved reviews from completed visits

export const getRatingBreakdown = (reviews: DoctorReview[]): RatingBreakdownRow[] =>
  [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((review) => review.rating === stars).length
    return { stars, count, percent: reviews.length ? Math.round((count / reviews.length) * 100) : 0 }
  })

export const filterByStars = (reviews: DoctorReview[], filter: ReviewStarFilter) =>
  filter === "all" ? reviews : reviews.filter((review) => review.rating === Number(filter))

// Ties are broken by date, newest first
export const sortReviews = (reviews: DoctorReview[], sort: ReviewSort) =>
  [...reviews].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date)
    if (sort === "highest") return b.rating - a.rating || byDate
    if (sort === "lowest") return a.rating - b.rating || byDate
    return byDate
  })
