import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { TrackLocationBody } from "../../types/type/TrackTrip.type"

// CHANGED: new file, public driver link (no login needed)

const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "No internet. Location will be sent when you are back online." }
}

export const getTrackTripFns = async (token: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.track.trip}/${token}`)
    return response.data
  } catch (error) {
    console.log("Error in getTrackTripFns - ", error)
    return getErrorResponse(error)
  }
}

export const sendTrackLocationFns = async ({ token, lat, lng }: TrackLocationBody): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.track.trip}/${token}/location`, { lat, lng })
    return response.data
  } catch (error) {
    console.log("Error in sendTrackLocationFns - ", error)
    return getErrorResponse(error)
  }
}

export const markTrackPickedUpFns = async (token: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.track.trip}/${token}/picked-up`)
    return response.data
  } catch (error) {
    console.log("Error in markTrackPickedUpFns - ", error)
    return getErrorResponse(error)
  }
}