import type { BloodBankReviewSummary, ReviewStarFilter } from "../../../types/type/blood/bloodBankType/BloodBankReview.type"

// CHANGED: mock bloodBankReviews removed - reviews come from the API

// CHANGED: before the API answers
export const emptyBloodBankReviewSummary: BloodBankReviewSummary = {
  averageRating: 0,
  totalReviews: 0,
  starCounts: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
}

export const reviewStarTabs: { value: ReviewStarFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
]
