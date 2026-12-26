import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampProfileDetails } from "../../types/type/blood/campType/CampProfile.type"

// Same as bloodBank.function.ts: always return { success, message } even when the call fails
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getCampProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campProfile.profile}`)
    return response.data
  } catch (error) {
    console.log("Error in getCampProfileFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateCampProfileFns = async (data: CampProfileDetails): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.campProfile.profile}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateCampProfileFns - ", error)
    return getErrorResponse(error)
  }
}

export const getCampPartnerBanksFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campProfile.partnerBanks}`)
    return response.data
  } catch (error) {
    console.log("Error in getCampPartnerBanksFns - ", error)
    return getErrorResponse(error)
  }
}
// Photo: reuses uploadBloodBankPhotoFns / deleteBloodBankPhotoFns (same BloodBank record)
