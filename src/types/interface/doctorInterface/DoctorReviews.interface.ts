import type { DoctorReview, ReviewSort, ReviewStarFilter } from "../../type/doctorType/DoctorReviews.type"

export interface StarRatingProps {
  rating: number
  size?: number
}

export interface RatingSummaryProps {
  reviews: DoctorReview[]
}

// CHANGED: chamberName removed, the review has it now
export interface ReviewCardProps {
  review: DoctorReview
}

// CHANGED: Reviews state (everything in Redux, no useState)
export interface DoctorReviewState {
  isLoading: boolean
  isError: string | null
  reviews: DoctorReview[]
  stars: ReviewStarFilter
  sort: ReviewSort
}
