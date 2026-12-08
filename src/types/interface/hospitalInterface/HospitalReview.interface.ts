import type {
  HospitalApiReview,
  HospitalReviewStarFilter,
  HospitalReviewSummary,
} from "../../type/hospitalType/HospitalReview.type"

// CHANGED: card shows the API review
export interface HospitalReviewCardProps {
  review: HospitalApiReview
}

// CHANGED: Reviews state (everything in Redux, no useState)
export interface HospitalReviewState {
  isLoading: boolean
  isError: string | null
  reviews: HospitalApiReview[]
  summary: HospitalReviewSummary
  stars: HospitalReviewStarFilter
}
