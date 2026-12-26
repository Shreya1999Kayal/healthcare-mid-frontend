import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// list with pagination
export const adminHospitalListFns = async ({ page, limit }: { page: number; limit: number }): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.hospitals}`, { params: { page, limit } })
    return response.data
  } catch (error) {
    console.log("Error in adminHospitalListFns - ", error)
    return getErrorResponse(error)
  }
}

// active <-> inactive (no body, like adminCategoryStatusFns)
export const adminHospitalActiveFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.hospitals}/${userId}/active`)
    return response.data
  } catch (error) {
    console.log("Error in adminHospitalActiveFns - ", error)
    return getErrorResponse(error)
  }
}

// permanent delete
export const adminHospitalDeleteFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.admin.hospitals}/${userId}`)
    return response.data
  } catch (error) {
    console.log("Error in adminHospitalDeleteFns - ", error)
    return getErrorResponse(error)
  }
}
