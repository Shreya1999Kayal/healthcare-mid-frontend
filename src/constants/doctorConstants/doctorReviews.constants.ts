import type { DoctorTabOption } from "../../types/type/doctorType/DoctorAppointments.type"
import type { ReviewSort, ReviewStarFilter } from "../../types/type/doctorType/DoctorReviews.type" // CHANGED: DoctorReview no longer needed here

export const reviewSortOptions: { value: ReviewSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "highest", label: "Highest rating" },
  { value: "lowest", label: "Lowest rating" },
]

export const reviewStarTabs: DoctorTabOption<ReviewStarFilter>[] = [
  { id: "all", label: "All" },
  { id: "5", label: "5 ★" },
  { id: "4", label: "4 ★" },
  { id: "3", label: "3 ★" },
  { id: "2", label: "2 ★" },
  { id: "1", label: "1 ★" },
]
