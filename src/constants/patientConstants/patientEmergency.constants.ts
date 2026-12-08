import type {
  PatientEmergencyFilterOptions,
  PatientEmergencyFilters,
} from "../../types/type/patientType/PatientEmergency.type"

// CHANGED: new file, patient Emergency constants

export const emptyPatientEmergencyFilters: PatientEmergencyFilters = {
  search: "",
  city: "",
  acceptingOnly: false,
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

// Accepting / diverting badge colours
export const patientErAcceptingClass = "rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700"
export const patientErDivertingClass = "rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600"
