import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodRequestBody } from "../../types/type/hospitalType/HospitalBlood.type"

// CHANGED: new file, same as hospitalReviewapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getBloodBanksForHospitalFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.bloodRequests}/banks`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBanksForHospitalFns - ", error)
    return getErrorResponse(error)
  }
}

export const getHospitalBloodRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.hospital.bloodRequests)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalBloodRequestsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createHospitalBloodRequestFns = async (data: BloodRequestBody): Promise<ApiResponse> => {
  try {
    const response = await api.post(endpoints.hospital.bloodRequests, data)
    return response.data
  } catch (error) {
    console.log("Error in createHospitalBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const cancelHospitalBloodRequestFns = async (requestId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.bloodRequests}/${requestId}/cancel`)
    return response.data
  } catch (error) {
    console.log("Error in cancelHospitalBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}
