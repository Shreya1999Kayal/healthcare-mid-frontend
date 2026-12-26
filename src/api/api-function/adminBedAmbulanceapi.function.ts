import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same as adminEmergencyapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// whole overview in one call (the page does the filtering)
export const adminBedAmbulanceFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.bedsAmbulances)
    return response.data
  } catch (error) {
    console.log("Error in adminBedAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}
