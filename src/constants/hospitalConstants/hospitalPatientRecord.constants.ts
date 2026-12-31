import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type"
import type { PatientRecordStatus } from "../../types/type/hospitalType/HospitalPatientRecord.type"

// CHANGED: new file, badge of each record
export const patientRecordStatusStyles: Record<PatientRecordStatus, HospitalStatusStyle> = {
  admitted: { label: "Admitted", className: "bg-amber-50 text-amber-700" },
  discharged: { label: "Discharged", className: "bg-emerald-50 text-emerald-700" },
  transferred: { label: "Transferred", className: "bg-orange-50 text-orange-700" },
  completed: { label: "Visit completed", className: "bg-sky-50 text-sky-700" },
}

// status dropdown ("" = all)
export const patientRecordFilters = [
  { value: "", label: "All records" },
  { value: "admitted", label: "Admitted now" },
  { value: "discharged", label: "Discharged" },
  { value: "transferred", label: "Transferred" },
  { value: "completed", label: "Completed visits" },
]
