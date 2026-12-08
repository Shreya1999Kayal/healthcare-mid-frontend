import type {
  ApiPatientHospitalCard,
  ApiPatientHospitalDetails,
  PatientHospitalFilterOptions,
  PatientHospitalFilters,
  PatientHospitalTab,
} from "../../type/patientType/PatientHospital.type"

// CHANGED: new file, Find Hospitals state (everything in Redux, no useState)
export interface PatientHospitalState {
  // list page
  hospitals: ApiPatientHospitalCard[]
  total: number
  totalPages: number
  searchText: string
  filters: PatientHospitalFilters
  filterOptions: PatientHospitalFilterOptions
  isHospitalsLoading: boolean
  hospitalsError: string | null

  // details page
  selectedHospital: ApiPatientHospitalDetails | null
  isHospitalLoading: boolean
  hospitalError: string | null
  activeTab: PatientHospitalTab
}

export interface PatientHospitalCardProps {
  hospital: ApiPatientHospitalCard
  patientId: string
}
