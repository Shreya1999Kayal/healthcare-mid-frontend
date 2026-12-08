import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  ApiPatientHospitalDetails,
  ApiPatientHospitalList,
  PatientHospitalFilterOptions,
} from "../../../types/type/patientType/PatientHospital.type"

// CHANGED: new file, Find Hospitals helpers

export const getHospitalListFromResponse = (response: ApiResponse) => response.data as ApiPatientHospitalList

export const getHospitalFilterOptionsFromResponse = (response: ApiResponse) => response.data as PatientHospitalFilterOptions

export const getHospitalFromResponse = (response: ApiResponse) => {
  const data = response.data as { hospital: ApiPatientHospitalDetails }
  return data.hospital
}
