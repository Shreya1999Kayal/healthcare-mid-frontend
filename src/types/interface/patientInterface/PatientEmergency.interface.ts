import type {
  ApiPatientEmergencyHospital,
  PatientEmergencyFilterOptions,
  PatientEmergencyFilters,
} from "../../type/patientType/PatientEmergency.type"

// CHANGED: new file, patient Emergency state (everything in Redux, no useState)
export interface PatientEmergencyState {
  // list page
  hospitals: ApiPatientEmergencyHospital[]
  total: number
  searchText: string // what is typed in the box (sent only on Search)
  filters: PatientEmergencyFilters // what the API was called with
  filterOptions: PatientEmergencyFilterOptions
  isHospitalsLoading: boolean
  hospitalsError: string | null

  // details page
  selectedHospital: ApiPatientEmergencyHospital | null
  isHospitalLoading: boolean
  hospitalError: string | null
}

export interface PatientEmergencyCardProps {
  hospital: ApiPatientEmergencyHospital
  patientId: string
}
