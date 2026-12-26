import type { CampReviewItem, CampReviewRole, CampReviewTab, MyCampReview } from "../../../type/blood/campType/CampReview.type"

// CHANGED: new file - slice state (no useState)
export interface CampReviewState {
  tab: CampReviewTab
  reviewable: CampReviewItem[] // camps not reviewed yet
  myReviews: MyCampReview[]
  target: CampReviewItem | null // camp whose form is open
  rating: number
  comment: string
  formError: string
  isLoading: boolean
  isSaving: boolean
  isError: string | null
}

export interface CampReviewSectionProps {
  role: CampReviewRole
}
