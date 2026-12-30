import type {
  PatientHospitalFilterOptions,
  PatientHospitalFilters,
  PatientHospitalTab,
} from "../../types/type/patientType/PatientHospital.type"

// CHANGED: new file, Find Hospitals constants

export const emptyPatientHospitalFilters: PatientHospitalFilters = {
  search: "",
  city: "",
  department: "",
  emergency: "",
  bedsAvailable: "",
  page: 1,
}

export const emptyPatientHospitalFilterOptions: PatientHospitalFilterOptions = {
  cities: [],
  departments: [],
}

// Tab pills on the details page
export const patientHospitalTabs: { label: string; value: PatientHospitalTab }[] = [
  { label: "Overview", value: "overview" },
  { label: "Departments", value: "departments" },
  { label: "Branches", value: "branches" },
  { label: "Beds and ICU", value: "beds" },
  { label: "Doctors", value: "doctors" },
  { label: "Reviews", value: "reviews" }, // CHANGED: new tab
]

// Same values as BED_CATEGORIES in the backend
export const patientBedCategoryLabel: Record<string, string> = {
  general: "General",
  "semi-private": "Semi-private",
  private: "Private",
  icu: "ICU",
  nicu: "NICU",
  emergency: "Emergency",
}
