import axios from "axios"
import api from "../api"
import { endpoints } from "../../helper/endpoints"
import { ADMIN_ALL } from "../../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  AdminFeedbackListParams,
  AdminFeedbackModerateParams,
} from "../../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminEmergencyapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// list ("all" and empty search are not sent)
export const adminFeedbackListFns = async ({ status, target, search }: AdminFeedbackListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.reviews, {
      params: {
        status,
        targetType: target === ADMIN_ALL ? undefined : target,
        search: search.trim() ? search.trim() : undefined,
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminFeedbackListFns - ", error)
    return getErrorResponse(error)
  }
}

// approve or reject (adminNote needed only for reject)
export const adminFeedbackModerateFns = async ({ id, status, adminNote }: AdminFeedbackModerateParams): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.reviews}/${id}`, { status, adminNote })
    return response.data
  } catch (error) {
    console.log("Error in adminFeedbackModerateFns - ", error)
    return getErrorResponse(error)
  }
}
