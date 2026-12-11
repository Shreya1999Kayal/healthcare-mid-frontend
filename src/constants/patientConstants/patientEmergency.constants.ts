import type {
  PatientEmergencyFilterOptions,
  PatientEmergencyFilters,
} from "../../types/type/patientType/PatientEmergency.type"

// CHANGED: new file, patient Emergency constants

export const emptyPatientEmergencyFilters: PatientEmergencyFilters = {
  search: "",
  city: "",
}

export const emptyPatientEmergencyFilterOptions: PatientEmergencyFilterOptions = {
  cities: [],
}

// Bed category -> label shown to the patient (same values as BED_CATEGORIES in the backend)
export const patientBedCategoryLabel: Record<string, string> = {
  general: "General",
  "semi-private": "Semi-private",
  private: "Private",
  icu: "ICU",
  nicu: "NICU",
  emergency: "Emergency",
}
