import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same as hospitalNotificationapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getDoctorNotificationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.notifications)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorNotificationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getDoctorUnreadCountFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.notifications}/unread-count`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorUnreadCountFns - ", error)
    return getErrorResponse(error)
  }
}

export const markDoctorNotificationReadFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.notifications}/${id}/read`)
    return response.data
  } catch (error) {
    console.log("Error in markDoctorNotificationReadFns - ", error)
    return getErrorResponse(error)
  }
}

export const markAllDoctorNotificationsReadFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.notifications}/read-all`)
    return response.data
  } catch (error) {
    console.log("Error in markAllDoctorNotificationsReadFns - ", error)
    return getErrorResponse(error)
  }
}