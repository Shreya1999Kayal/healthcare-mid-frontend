import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type"
import type {
  BloodComponent,
  BloodGroup,
  BloodRequestFilter,
  BloodRequestFormValues,
  BloodRequestStatus,
  BloodStockItem,
  RequestUrgency,
  StockLevel,
} from "../../types/type/hospitalType/HospitalBlood.type"

// A group with this many units or fewer shows "Low"
export const LOW_STOCK_LIMIT = 3

export const bloodGroups: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

export const bloodComponentLabels: Record<BloodComponent, string> = {
  "whole-blood": "Whole blood",
  prbc: "Packed red cells (PRBC)",
  platelets: "Platelets",
  plasma: "Plasma",
}

export const urgencyStyles: Record<RequestUrgency, HospitalStatusStyle> = {
  normal: { label: "Normal", className: "bg-slate-100 text-slate-600" },
  urgent: { label: "Urgent", className: "bg-amber-50 text-amber-700" },
  emergency: { label: "Emergency", className: "bg-red-50 text-red-600" },
}

export const bloodRequestStatusStyles: Record<BloodRequestStatus, HospitalStatusStyle> = {
  requested: { label: "Requested", className: "bg-amber-50 text-amber-700" }, // CHANGED: was pending
  accepted: { label: "Accepted", className: "bg-sky-50 text-sky-700" },
  delivered: { label: "Received", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-rose-50 text-rose-700" },
  cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-600" },
  // CHANGED: dispatched removed
}

export const stockLevelStyles: Record<StockLevel, HospitalStatusStyle> = {
  ok: { label: "In stock", className: "border-hospital-border bg-white" },
  low: { label: "Low", className: "border-amber-300 bg-amber-50" },
  out: { label: "Out of stock", className: "border-red-300 bg-red-50" },
}

export const bloodRequestFilters: { value: BloodRequestFilter; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "closed", label: "Closed" },
  { value: "all", label: "All" },
]

// Statuses that still need something to happen
// CHANGED: same names as the backend
export const activeRequestStatuses: BloodRequestStatus[] = ["requested", "accepted"]

// CHANGED: partnerBloodBanks removed - real blood banks come from the API

export const emptyBloodRequestForm: BloodRequestFormValues = {
  patient: "", group: "", component: "", units: "1", urgency: "normal", bloodBank: "", requiredBy: "", note: "",
}

// Placeholder data, replace with real data from the API later
export const hospitalBloodStock: BloodStockItem[] = [
  { group: "A+", units: 12 },
  { group: "A-", units: 2 },
  { group: "B+", units: 15 },
  { group: "B-", units: 3 },
  { group: "AB+", units: 6 },
  { group: "AB-", units: 0 },
  { group: "O+", units: 18 },
  { group: "O-", units: 1 },
]

// CHANGED: hospitalBloodRequests mock removed - requests come from the API

// CHANGED: status badge for requests coming from patients
export const patientRequestStatusStyles: Record<string, { label: string; className: string }> = {
  pending: { label: "New", className: "bg-amber-100 text-amber-800" },
  accepted: { label: "Accepted", className: "bg-sky-100 text-sky-800" },
  dispatched: { label: "On the way", className: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "Delivered", className: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rejected", className: "bg-rose-100 text-rose-700" },
  cancelled: { label: "Cancelled by patient", className: "bg-slate-100 text-slate-600" },
  autoCancelled: { label: "Taken by another provider", className: "bg-slate-100 text-slate-600" },
  expired: { label: "Expired", className: "bg-slate-100 text-slate-600" },
}
