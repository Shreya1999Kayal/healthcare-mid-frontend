import type { CampDonorFilter, CampDonorStatus, CampDonorTypeFilter, CampMarkStatus, CampOutsiderValues } from "../../../types/type/blood/campType/CampDonor.type"

// CHANGED: tabs are registration statuses now (eligibility is checked by the backend)
export const ALL_CAMPS = "all"
export const CAMP_DEFER_REASON_MIN = 3

export const campDonorFilters: { value: CampDonorFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "invited", label: "Invited" },
  { value: "registered", label: "Registered" },
  { value: "attended", label: "Attended" },
  { value: "donated", label: "Donated" },
  { value: "deferred", label: "Deferred" },
  { value: "declined", label: "Declined" },
]

export const campDonorTypeFilters: { value: CampDonorTypeFilter; label: string }[] = [
  { value: "all", label: "All donors" },
  { value: "seva", label: "Seva donors" },
  { value: "outsider", label: "Outsiders" },
]

export const campDonorStatusStyles: Record<CampDonorStatus, string> = {
  invited: "bg-sky-50 text-sky-700",
  declined: "bg-gray-100 text-gray-600",
  registered: "bg-indigo-50 text-indigo-700",
  attended: "bg-amber-50 text-amber-700",
  donated: "bg-emerald-50 text-emerald-700",
  deferred: "bg-red-50 text-red-700",
}

export const campSourceLabels = { self: "Self", invite: "Invited", organiser: "Added" }

export const campMarkOptions: { value: CampMarkStatus; label: string }[] = [
  { value: "attended", label: "Attended" },
  { value: "donated", label: "Donated" },
  { value: "deferred", label: "Deferred (not allowed today)" },
]

export const campDonorGenders = ["Male", "Female", "Other"]

export const emptyCampOutsider: CampOutsiderValues = { name: "", phone: "", bloodGroup: "", age: "", gender: "" }
