import type { PatientDoctorFilterOptions, PatientDoctorFilters } from "../../types/type/patientType/PatientDoctor.type"

// CHANGED: new file, Find Doctors constants

export const emptyPatientDoctorFilters: PatientDoctorFilters = {
  search: "",
  specialisation: "",
  city: "",
  language: "",
  page: 1,
}

export const emptyPatientDoctorFilterOptions: PatientDoctorFilterOptions = {
  specialisations: [],
  cities: [],
  languages: [],
}

// Slot status -> colour of the message box
export const patientSlotStatusClass: Record<string, string> = {
  open: "border-patient-border bg-patient-bg text-patient-navy",
  closed: "border-gray-200 bg-gray-50 text-gray-600",
  leave: "border-amber-200 bg-amber-50 text-amber-700",
  paused: "border-red-200 bg-red-50 text-red-600",
}
