import type { CampReviewTab, MyCampReview } from "../../../types/type/blood/campType/CampReview.type"

// CHANGED: new file - same limits as the backend
export const CAMP_REVIEW_MIN = 10
export const CAMP_REVIEW_MAX = 500

export const campReviewTabs: { value: CampReviewTab; label: string }[] = [
  { value: "received", label: "About me" },
  { value: "camps", label: "Review camps" },
]

export const campReviewStatusStyles: Record<MyCampReview["status"], string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
}
