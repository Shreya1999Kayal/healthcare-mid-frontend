import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  ApiPatientEmergencyHospital,
  ApiPatientEmergencyList,
  PatientEmergencyFilterOptions,
} from "../../../types/type/patientType/PatientEmergency.type"
import { patientBedCategoryLabel } from "../../../constants/patientConstants/patientEmergency.constants"

// CHANGED: new file, patient Emergency helpers

// Each API puts its data in response.data
export const getEmergencyListFromResponse = (response: ApiResponse) => response.data as ApiPatientEmergencyList

export const getEmergencyFilterOptionsFromResponse = (response: ApiResponse) =>
  response.data as PatientEmergencyFilterOptions

export const getEmergencyHospitalFromResponse = (response: ApiResponse) => {
  const data = response.data as { hospital: ApiPatientEmergencyHospital }
  return data.hospital
}

// "icu" -> "ICU" (unknown value shown as it is)
export const getBedCategoryLabel = (category: string) => patientBedCategoryLabel[category] || category
