import type { BloodBankStatusStyle } from "../../../types/type/blood/bloodBankType/BloodBankDashboard.type"
import type {
  BloodBankPatientRequestFilter,
  BloodBankPatientRequestStatus,
} from "../../../types/type/blood/bloodBankType/BloodBankRequest.type" // CHANGED
import type {
  BloodBankRequestFilter,
  BloodBankRequestStatus,
  BloodComponent, // CHANGED
  RequestUrgency,
} from "../../../types/type/blood/bloodBankType/BloodBankRequest.type" // CHANGED: BloodBankRequest removed (mock deleted)

export const requestStatusStyles: Record<BloodBankRequestStatus, BloodBankStatusStyle> = {
  requested: { label: "Requested", className: "bg-amber-50 text-amber-700" },
  accepted: { label: "Accepted", className: "bg-sky-50 text-sky-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
  delivered: { label: "Delivered", className: "bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-600" }, // CHANGED
}

// CHANGED: shown under the units in the table
export const requestComponentLabels: Record<BloodComponent, string> = {
  "whole-blood": "Whole blood",
  prbc: "Packed red cells",
  platelets: "Platelets",
  plasma: "Plasma",
}

export const urgencyStyles: Record<RequestUrgency, BloodBankStatusStyle> = {
  normal: { label: "Normal", className: "bg-slate-100 text-slate-600" },
  urgent: { label: "Urgent", className: "bg-amber-50 text-amber-700" },
  emergency: { label: "Emergency", className: "bg-red-50 text-red-600" },
}

// CHANGED: "All" first, then the request flow order (Rejected last)
export const requestFilters: { value: BloodBankRequestFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "requested", label: "Requested" },
  { value: "accepted", label: "Accepted" },
  { value: "delivered", label: "Delivered" },
  { value: "rejected", label: "Rejected" },
]

// CHANGED: bloodBankRequests mock array deleted (data comes from the API)

// CHANGED: patient request badges
export const patientRequestStatusStyles: Record<BloodBankPatientRequestStatus, BloodBankStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  accepted: { label: "Accepted", className: "bg-sky-50 text-sky-700" },
  dispatched: { label: "Dispatched", className: "bg-indigo-50 text-indigo-700" },
  delivered: { label: "Delivered", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
  cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-600" },
  autoCancelled: { label: "Taken by another", className: "bg-slate-100 text-slate-600" },
  expired: { label: "Expired", className: "bg-slate-100 text-slate-600" },
}

// CHANGED: patient tab pills
export const patientRequestFilters: { value: BloodBankPatientRequestFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "rejected", label: "Rejected" },
  { value: "closed", label: "Closed" },
]

// CHANGED: small badge that says where the request came from
export const requestSourceStyles: Record<"hospital" | "patient", BloodBankStatusStyle> = {
  hospital: { label: "Hospital", className: "bg-sky-50 text-sky-700" },
  patient: { label: "Patient", className: "bg-violet-50 text-violet-700" },
}
