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

export const getBloodBankNotificationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.bloodBank.notifications)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankNotificationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getBloodBankUnreadCountFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.bloodBank.notifications}/unread-count`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankUnreadCountFns - ", error)
    return getErrorResponse(error)
  }
}

export const markBloodBankNotificationReadFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.notifications}/${id}/read`)
    return response.data
  } catch (error) {
    console.log("Error in markBloodBankNotificationReadFns - ", error)
    return getErrorResponse(error)
  }
}

export const markAllBloodBankNotificationsReadFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.notifications}/read-all`)
    return response.data
  } catch (error) {
    console.log("Error in markAllBloodBankNotificationsReadFns - ", error)
    return getErrorResponse(error)
  }
}
