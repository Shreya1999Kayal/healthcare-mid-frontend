import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same as hospitalBloodRequestapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getHospitalPatientBloodRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.hospital.patientBloodRequests)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalPatientBloodRequestsFns - ", error)
    return getErrorResponse(error)
  }
}

export const acceptPatientBloodRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.patientBloodRequests}/${id}/accept`)
    return response.data
  } catch (error) {
    console.log("Error in acceptPatientBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const rejectPatientBloodRequestFns = async (id: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.patientBloodRequests}/${id}/reject`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in rejectPatientBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const dispatchPatientBloodRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.patientBloodRequests}/${id}/dispatch`)
    return response.data
  } catch (error) {
    console.log("Error in dispatchPatientBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const deliverPatientBloodRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.patientBloodRequests}/${id}/deliver`)
    return response.data
  } catch (error) {
    console.log("Error in deliverPatientBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}
