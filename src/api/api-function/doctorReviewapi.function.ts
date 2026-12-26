import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same as hospitalReviewapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// my approved reviews
export const getDoctorReviewsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.reviews)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorReviewsFns - ", error)
    return getErrorResponse(error)
  }
}
