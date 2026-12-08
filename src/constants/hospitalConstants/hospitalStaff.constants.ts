import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type"
import type {
  StaffFilter,
  StaffFormValues,
  StaffPermissionOption,
  StaffShift,
  StaffStatus,
} from "../../types/type/hospitalType/HospitalStaff.type"

// CHANGED: same 6 values as STAFF_PERMISSIONS in the backend
export const staffPermissionOptions: StaffPermissionOption[] = [
  { value: "branches", label: "Branches" },
  { value: "departments", label: "Departments" },
  { value: "beds", label: "Beds and ICU" },
  { value: "ambulances", label: "Ambulances" },
  { value: "emergency", label: "Emergency" },
  { value: "blood-stock", label: "Blood management" },
]

// CHANGED: same as STAFF_SHIFTS in the backend
export const staffShiftLabels: Record<StaffShift, string> = {
  morning: "Morning",
  evening: "Evening",
  night: "Night",
}

export const staffShiftOptions = Object.keys(staffShiftLabels) as StaffShift[]

// CHANGED: only active / inactive now
export const staffStatusStyles: Record<StaffStatus, HospitalStatusStyle> = {
  active: { label: "Active", className: "bg-emerald-50 text-emerald-700" },
  inactive: { label: "Inactive", className: "bg-slate-100 text-slate-600" },
}

// CHANGED: status pills on the page (replaces the role filter)
export const staffStatusFilters: { value: StaffFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]

export const emptyStaffForm: StaffFormValues = {
  name: "", email: "", phone: "", designation: "", department: "", shift: "morning", status: "active", permissions: [],
}

// CHANGED: mock hospitalStaff removed, staff come only from the API
