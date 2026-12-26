import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampView } from "../../types/type/public/Blood.type"

const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getPublicCampsFns = async (view: CampView): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.publicCamp.camps, { params: { view } })
    return response.data
  } catch (error) {
    console.log("Error in getPublicCampsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPublicCampDetailsFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.publicCamp.camps}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in getPublicCampDetailsFns - ", error)
    return getErrorResponse(error)
  }
}
