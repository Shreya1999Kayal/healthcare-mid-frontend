import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampEventPayload } from "../../types/type/blood/campType/CampEvent.type"

// Same as campProfileapi.function.ts: always return { success, message }
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getCampEventsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campEvent.camps}`)
    return response.data
  } catch (error) {
    console.log("Error in getCampEventsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createCampEventFns = async (data: CampEventPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.campEvent.camps}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createCampEventFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateCampEventFns = async (id: string, data: CampEventPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.campEvent.camps}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateCampEventFns - ", error)
    return getErrorResponse(error)
  }
}

export const cancelCampEventFns = async (id: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.campEvent.camps}/${id}/cancel`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in cancelCampEventFns - ", error)
    return getErrorResponse(error)
  }
}
