import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getMyCampRegistrationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.donor.camps + "/my")
    return response.data
  } catch (error) {
    console.log("Error in getMyCampRegistrationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const respondToCampInviteFns = async (registrationId: string, accept: boolean): Promise<ApiResponse> => {
  try {
    const response = await api.patch(
      endpoints.donor.camps + "/registrations/" + registrationId + "/respond",
      { accept },
    )
    return response.data
  } catch (error) {
    console.log("Error in respondToCampInviteFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: leave a joined camp
export const leaveCampFns = async (registrationId: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(endpoints.donor.camps + "/registrations/" + registrationId)
    return response.data
  } catch (error) {
    console.log("Error in leaveCampFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: upcoming camps of verified organisers (backend already has GET /donor/camps)
export const getUpcomingCampsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.donor.camps)
    return response.data
  } catch (error) {
    console.log("Error in getUpcomingCampsFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: donor joins a camp on their own (backend already has POST /donor/camps/:bloodCampId/register)
export const registerForCampFns = async (bloodCampId: string): Promise<ApiResponse> => {
  try {
    const response = await api.post(endpoints.donor.camps + "/" + bloodCampId + "/register")
    return response.data
  } catch (error) {
    console.log("Error in registerForCampFns - ", error)
    return getErrorResponse(error)
  }
}
