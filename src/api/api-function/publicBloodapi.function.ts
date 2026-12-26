import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BankView } from "../../types/type/public/Blood.type"

// CHANGED: new file
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getPublicBanksFns = async (view: BankView): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.publicBlood.banks, { params: { view } })
    return response.data
  } catch (error) {
    console.log("Error in getPublicBanksFns - ", error)
    return getErrorResponse(error)
  }
}

// group "" = all groups
export const getPublicDonorsFns = async (group: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.publicBlood.donors, { params: { group } })
    return response.data
  } catch (error) {
    console.log("Error in getPublicDonorsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getBloodSummaryFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.publicBlood.summary)
    return response.data
  } catch (error) {
    console.log("Error in getBloodSummaryFns - ", error)
    return getErrorResponse(error)
  }
}
