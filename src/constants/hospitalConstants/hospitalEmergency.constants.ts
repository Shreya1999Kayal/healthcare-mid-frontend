import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type"
import type {
  ArrivalMode,
  EmergencyAction,
  EmergencyCaseFormValues,
  EmergencyCaseType,
  EmergencyFilter,
  EmergencyPriority,
  EmergencyStatus,
} from "../../types/type/hospitalType/HospitalEmergency.type"
// CHANGED: hospitalDoctors import removed (doctor options moved to the helper)

export const priorityStyles: Record<EmergencyPriority, HospitalStatusStyle> = {
  critical: { label: "Critical", className: "bg-red-50 text-red-600" },
  serious: { label: "Serious", className: "bg-amber-50 text-amber-700" },
  stable: { label: "Stable", className: "bg-emerald-50 text-emerald-700" },
}

// Coloured left edge of the card
export const priorityBorders: Record<EmergencyPriority, string> = {
  critical: "border-l-red-500",
  serious: "border-l-amber-500",
  stable: "border-l-emerald-500",
}

// Critical first
export const priorityRank: Record<EmergencyPriority, number> = { critical: 0, serious: 1, stable: 2 }

export const caseTypeLabels: Record<EmergencyCaseType, string> = {
  accident: "Accident / injury",
  cardiac: "Heart attack / chest pain",
  stroke: "Stroke",
  burns: "Burns",
  breathing: "Breathing problem",
  other: "Other",
}

export const arrivalModeLabels: Record<ArrivalMode, string> = {
  ambulance: "Ambulance",
  "walk-in": "Walk-in",
  referral: "Referred by another hospital",
}

export const emergencyStatusStyles: Record<EmergencyStatus, HospitalStatusStyle> = {
  incoming: { label: "Incoming", className: "bg-indigo-50 text-indigo-700" },
  arrived: { label: "Arrived", className: "bg-sky-50 text-sky-700" },
  "in-treatment": { label: "In treatment", className: "bg-violet-50 text-violet-700" },
  admitted: { label: "Admitted", className: "bg-emerald-50 text-emerald-700" },
  discharged: { label: "Discharged", className: "bg-slate-100 text-slate-600" },
  transferred: { label: "Transferred", className: "bg-orange-50 text-orange-700" },
}

// Buttons shown for each status
export const emergencyActions: Record<EmergencyStatus, EmergencyAction[]> = {
  incoming: [{ label: "Mark arrived", next: "arrived" }],
  arrived: [{ label: "Start treatment", next: "in-treatment" }],
  "in-treatment": [], // CHANGED: Admit / Discharge / Transfer are in the close box on the card (they need a ward or hospital name)
  admitted: [{ label: "Discharge", next: "discharged" }], // CHANGED: was []
  discharged: [],
  transferred: [],
}

export const activeEmergencyStatuses: EmergencyStatus[] = ["incoming", "arrived", "in-treatment"]

export const emergencyFilters: { value: EmergencyFilter; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "admitted", label: "Admitted" }, // CHANGED: new
  { value: "closed", label: "Discharged" }, // CHANGED: was "Closed"
  { value: "all", label: "All" },
]

// CHANGED: value of the branch pill that shows every branch
export const ALL_BRANCHES = "all"

export const emergencyGenderOptions = ["Male", "Female", "Other", "Not known"]

export const emptyEmergencyForm: EmergencyCaseFormValues = {
  patient: "", age: "", gender: "Not known", caseType: "", priority: "", complaint: "", arrivalMode: "", ambulanceNo: "",
  branchId: "", departmentId: "", ambulanceId: "", pickup: "", // CHANGED: new fields
}

// CHANGED: mock hospitalEmergencyCases and emergencyDoctorOptions deleted (cases come from the API now)
