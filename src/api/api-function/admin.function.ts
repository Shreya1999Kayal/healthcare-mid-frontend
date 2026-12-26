import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// Same as in auth.function.ts: always return { success, message } even when the call fails
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// ================= VERIFICATION =================
export const getApplicationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.verifications}`)
    return response.data
  } catch (error) {
    console.log("Error in getApplicationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const approveApplicationFns = async (applicantId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.verifications}/${applicantId}/approve`)
    return response.data
  } catch (error) {
    console.log("Error in approveApplicationFns - ", error)
    return getErrorResponse(error)
  }
}

export const rejectApplicationFns = async (applicantId: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.verifications}/${applicantId}/reject`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in rejectApplicationFns - ", error)
    return getErrorResponse(error)
  }
}
