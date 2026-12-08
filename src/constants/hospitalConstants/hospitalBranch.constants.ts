import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type"
import type { BranchField, BranchFilter, BranchFormValues, BranchStatus } from "../../types/type/hospitalType/HospitalBranch.type"

export const branchStatusStyles: Record<BranchStatus, HospitalStatusStyle> = {
  active: { label: "Active", className: "bg-emerald-50 text-emerald-700" },
  inactive: { label: "Inactive", className: "bg-slate-100 text-slate-600" },
}

export const branchFilters: { value: BranchFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]

export const branchFields: BranchField[] = [
  { name: "name", label: "Branch name", placeholder: "e.g. Seva City Hospital, Salt Lake" },
  { name: "manager", label: "Branch manager", placeholder: "Full name" },
  { name: "city", label: "City" },
  { name: "pincode", label: "Pincode", placeholder: "700091" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "9876543210" }, // CHANGED
  { name: "beds", label: "Total beds", type: "number" },
  { name: "address", label: "Address", fullWidth: true },
]

export const emptyBranchForm: BranchFormValues = {
  name: "", city: "", address: "", pincode: "", phone: "", manager: "", beds: "", emergency24x7: false,
  lat: null, // CHANGED: no pin yet
  lng: null, // CHANGED
}
