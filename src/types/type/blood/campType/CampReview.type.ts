// CHANGED: new file - donor / blood bank writes a camp review
export type CampReviewRole = "donor" | "bloodBank"
export type CampReviewTab = "received" | "camps"

// donor -> campRegistrationId, blood bank -> campCollectionId
export type CampReviewItem = {
  campRegistrationId?: string
  campCollectionId?: string
  campName: string // organiser
  campTitle: string
  date: string
  venue: string
  city: string
}

export type MyCampReview = {
  _id: string
  campName: string
  campTitle: string
  campDate: string
  rating: number
  comment: string
  status: "pending" | "approved" | "rejected"
  adminNote: string
  createdAt: string
}

export type CampReviewPayload = {
  campRegistrationId?: string
  campCollectionId?: string
  rating: number
  comment: string
}
