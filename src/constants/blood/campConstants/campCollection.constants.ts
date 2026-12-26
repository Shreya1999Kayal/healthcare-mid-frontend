import type {
  CampCollectionBloodGroup,
  CampCollectionCounts,
  CampCollectionFilter,
  CampCollectionStatus,
} from "../../../types/type/blood/campType/CampCollection.type"

// CHANGED: camp Collections

export const campCollectionBloodGroups: CampCollectionBloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

export const campCollectionFilterOptions: { value: CampCollectionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "saved", label: "Saved" },
  { value: "handedOver", label: "Handed over" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
]

export const emptyCampCollectionCounts: CampCollectionCounts = {
  all: 0,
  saved: 0,
  handedOver: 0,
  accepted: 0,
  rejected: 0,
}

export const campCollectionStatusStyles: Record<CampCollectionStatus, { label: string; className: string }> = {
  saved: { label: "Saved", className: "bg-gray-100 text-gray-700" },
  handedOver: { label: "Handed over", className: "bg-amber-100 text-amber-700" },
  accepted: { label: "Accepted", className: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-100 text-blood-primary-dark" },
}

export const CAMP_HANDOVER_REJECT_MIN = 3 // same as the backend validator
