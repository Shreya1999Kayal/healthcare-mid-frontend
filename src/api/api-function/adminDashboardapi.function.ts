import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same style as admin.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getAdminDashboardFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.dashboard)
    return response.data
  } catch (error) {
    console.log("Error in getAdminDashboardFns - ", error)
    return getErrorResponse(error)
  }
}
