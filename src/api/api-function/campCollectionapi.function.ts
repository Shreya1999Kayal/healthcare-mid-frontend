import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: camp Collections + blood bank Camp handovers (same pattern as campEventapi.function.ts)
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// ---------- camp ----------

export const getCampCollectionsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campCollection.collections}`)
    return response.data
  } catch (error) {
    console.log("Error in getCampCollectionsFns - ", error)
    return getErrorResponse(error)
  }
}

export const recountCampCollectionFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.campCollection.collections}/${id}/recount`)
    return response.data
  } catch (error) {
    console.log("Error in recountCampCollectionFns - ", error)
    return getErrorResponse(error)
  }
}

export const handOverCampCollectionFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.campCollection.collections}/${id}/hand-over`)
    return response.data
  } catch (error) {
    console.log("Error in handOverCampCollectionFns - ", error)
    return getErrorResponse(error)
  }
}

// ---------- blood bank ----------

export const getBloodBankHandoversFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campCollection.bankHandovers}/incoming`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankHandoversFns - ", error)
    return getErrorResponse(error)
  }
}

export const acceptBloodBankHandoverFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.campCollection.bankHandovers}/${id}/accept`)
    return response.data
  } catch (error) {
    console.log("Error in acceptBloodBankHandoverFns - ", error)
    return getErrorResponse(error)
  }
}

export const rejectBloodBankHandoverFns = async (id: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.campCollection.bankHandovers}/${id}/reject`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in rejectBloodBankHandoverFns - ", error)
    return getErrorResponse(error)
  }
}
