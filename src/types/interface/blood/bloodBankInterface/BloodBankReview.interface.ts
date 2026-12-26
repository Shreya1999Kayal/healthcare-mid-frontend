import type {
  BloodBankReview,
  BloodBankReviewSummary,
  ReviewStarFilter,
} from "../../../type/blood/bloodBankType/BloodBankReview.type"

// CHANGED: summary comes from the backend
export interface BloodBankRatingSummaryProps {
  summary: BloodBankReviewSummary
}

export interface BloodBankReviewCardProps {
  review: BloodBankReview
}

// CHANGED: Redux state (no useState)
export interface BloodBankReviewState {
  isLoading: boolean
  isError: string | null
  reviews: BloodBankReview[]
  summary: BloodBankReviewSummary
  stars: ReviewStarFilter
}
