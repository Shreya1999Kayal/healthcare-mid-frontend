// CHANGED: same shape as backend bloodReviewController (mock fields bankId / status removed)
export type BloodBankReview = {
  _id: string
  // CHANGED: blood bank review (from a patient)
  patientName?: string
  group?: string // blood group delivered
  units?: number
  // CHANGED: camp review (from a donor or a blood bank)
  reviewerName?: string
  reviewerRole?: "donor" | "bloodBank"
  campTitle?: string
  campDate?: string
  rating: number // 1 to 5
  comment: string
  createdAt: string
}

// CHANGED: starCounts keys are "1" to "5"
export type BloodBankReviewSummary = {
  averageRating: number
  totalReviews: number
  starCounts: Record<string, number>
}

export type ReviewStarFilter = "all" | "5" | "4" | "3" | "2" | "1"
