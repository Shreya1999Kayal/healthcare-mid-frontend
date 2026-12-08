import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { ApiEmergencyRequest } from "../../../types/type/patientType/PatientEmergencyRequest.type"
import type { LatLng } from "../../../types/type/map.type"

// CHANGED: new file

export const getRequestsFromResponse = (response: ApiResponse) => {
  const data = response.data as { requests: ApiEmergencyRequest[] }
  return data.requests
}

export const getRequestFromResponse = (response: ApiResponse) => {
  const data = response.data as { request: ApiEmergencyRequest }
  return data.request
}

export const getLocationFromResponse = (response: ApiResponse) => {
  const data = response.data as LatLng & { id: string; locationUpdatedAt: string }
  return data
}

// pending + accepted are still open
export const isOpenRequest = (request: ApiEmergencyRequest) => request.status === "pending" || request.status === "accepted"
