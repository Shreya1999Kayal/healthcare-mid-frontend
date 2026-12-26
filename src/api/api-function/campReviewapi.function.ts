import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampReviewPayload, CampReviewRole } from "../../types/type/blood/campType/CampReview.type"

// CHANGED: new file - one set of functions for both roles, only the URL is different
const getUrl = (role: CampReviewRole) => (role === "donor" ? endpoints.donor.campReviews : endpoints.bloodBank.campReviews)

const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getReviewableCampsFns = async (role: CampReviewRole): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${getUrl(role)}/reviewable`)
    return response.data
  } catch (error) {
    console.log("Error in getReviewableCampsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getMyCampReviewsFns = async (role: CampReviewRole): Promise<ApiResponse> => {
  try {
    const response = await api.get(getUrl(role))
    return response.data
  } catch (error) {
    console.log("Error in getMyCampReviewsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createCampReviewFns = async (role: CampReviewRole, data: CampReviewPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(getUrl(role), data)
    return response.data
  } catch (error) {
    console.log("Error in createCampReviewFns - ", error)
    return getErrorResponse(error)
  }
}
