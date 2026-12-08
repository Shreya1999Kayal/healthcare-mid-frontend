import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type"
import type {
  DepartmentField,
  DepartmentFilter,
  DepartmentFormValues,
  DepartmentStatus,
} from "../../types/type/hospitalType/HospitalDepartment.type"

export const departmentStatusStyles: Record<DepartmentStatus, HospitalStatusStyle> = {
  open: { label: "Open", className: "bg-emerald-50 text-emerald-700" },
  closed: { label: "Closed", className: "bg-slate-100 text-slate-600" },
}

export const departmentFilters: { value: DepartmentFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
]

export const departmentNameOptions = [
  "Cardiology", "General Medicine", "Paediatrics", "Orthopaedics", "Gynaecology", "Neurology",
  "Dermatology", "ENT", "Ophthalmology", "Psychiatry", "Oncology", "Urology",
  "Gastroenterology", "Pulmonology", "Nephrology", "Radiology", "Emergency medicine",
]

export const departmentFields: DepartmentField[] = [
  { name: "name", label: "Department", required: true, options: departmentNameOptions },
  { name: "head", label: "Head doctor", required: true, placeholder: "e.g. Dr. Amit Roy" },
  { name: "doctors", label: "Number of doctors", required: true, type: "number" },
  { name: "floor", label: "Floor / block", required: true, placeholder: "e.g. 2nd floor, Block A" },
  { name: "opdTimings", label: "OPD timings", required: true, placeholder: "e.g. Mon to Sat, 9 AM to 5 PM" },
  { name: "phone", label: "Department phone", type: "tel", placeholder: "Leave empty to use the main number" },
  { name: "services", label: "Services (one per line)", type: "textarea", fullWidth: true },
]

export const emptyDepartmentForm: DepartmentFormValues = {
  name: "", head: "", doctors: "", floor: "", phone: "", opdTimings: "", services: "",
}
