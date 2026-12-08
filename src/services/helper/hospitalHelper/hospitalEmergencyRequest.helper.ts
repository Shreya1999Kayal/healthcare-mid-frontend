import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { ApiHospitalEmergencyRequest } from "../../../types/type/hospitalType/HospitalEmergencyRequest.type"

// CHANGED: new file

export const getHospitalRequestsFromResponse = (response: ApiResponse) => {
  const data = response.data as { requests: ApiHospitalEmergencyRequest[] }
  return data.requests
}

export const getHospitalRequestFromResponse = (response: ApiResponse) => {
  const data = response.data as { request: ApiHospitalEmergencyRequest }
  return data.request
}
