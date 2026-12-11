export type ReviewSort = "newest" | "highest" | "lowest"
export type ReviewStarFilter = "all" | "5" | "4" | "3" | "2" | "1"

// pending = waiting for the admin; the doctor sees only approved reviews
export type ReviewStatus = "pending" | "approved" | "rejected"

// CHANGED: shape sent by GET /doctor/reviews (backend sends only approved ones,
// so status / doctorId / appointmentId / patientId are not needed here)
export type DoctorReview = {
  id: string
  patient: string
  chamberId: string
  chamberName: string // CHANGED: comes from the API, no mock chambers
  rating: number // 1 to 5
  comment: string
  date: string // yyyy-mm-dd
}

export type RatingBreakdownRow = {
  stars: number
  count: number
  percent: number
}