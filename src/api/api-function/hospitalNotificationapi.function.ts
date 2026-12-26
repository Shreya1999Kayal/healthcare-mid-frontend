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

export const getHospitalNotificationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.hospital.notifications)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalNotificationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getHospitalUnreadCountFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.notifications}/unread-count`)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalUnreadCountFns - ", error)
    return getErrorResponse(error)
  }
}

export const markHospitalNotificationReadFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.notifications}/${id}/read`)
    return response.data
  } catch (error) {
    console.log("Error in markHospitalNotificationReadFns - ", error)
    return getErrorResponse(error)
  }
}

export const markAllHospitalNotificationsReadFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.notifications}/read-all`)
    return response.data
  } catch (error) {
    console.log("Error in markAllHospitalNotificationsReadFns - ", error)
    return getErrorResponse(error)
  }
}
