import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: camp Reports (same pattern as campCollectionapi.function.ts)
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getCampReportsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campReport.reports}`)
    return response.data
  } catch (error) {
    console.log("Error in getCampReportsFns - ", error)
    return getErrorResponse(error)
  }
}
