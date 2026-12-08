// pending = waiting for the admin; the hospital sees only approved reviews
export type HospitalReviewStatus = "pending" | "approved" | "rejected"

export type HospitalReviewStarFilter = "all" | "5" | "4" | "3" | "2" | "1"

export type HospitalReview = {
  id: string
  hospitalId: string // review is about this hospital (h1, h2 ...)
  patient: string
  department: string
  rating: number // 1 to 5
  comment: string
  date: string // yyyy-mm-dd
  status: HospitalReviewStatus
}

// CHANGED: same shape as backend hospitalReviewController
export type HospitalApiReview = {
  _id: string
  patientName: string
  doctorName: string // doctor seen at that visit
  rating: number
  comment: string
  createdAt: string
}

// CHANGED: starCounts keys are "1" to "5"
export type HospitalReviewSummary = {
  averageRating: number
  totalReviews: number
  starCounts: Record<string, number>
}
