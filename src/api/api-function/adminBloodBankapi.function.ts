import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminBloodBankListParams, AdminCampListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminDoctorapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// Blood banks tab
export const adminBloodBankListFns = async ({ page, limit, search }: AdminBloodBankListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.bloodBanks, {
      params: { page, limit, search: search.trim() ? search.trim() : undefined },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminBloodBankListFns - ", error)
    return getErrorResponse(error)
  }
}

// Camps tab ("all" is not sent)
export const adminCampListFns = async ({ page, limit, search, status }: AdminCampListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.bloodBanks}/camps`, {
      params: {
        page,
        limit,
        search: search.trim() ? search.trim() : undefined,
        status: status === ADMIN_ALL ? undefined : status,
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminCampListFns - ", error)
    return getErrorResponse(error)
  }
}

// active <-> suspended (no body)
export const adminBloodBankActiveFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.bloodBanks}/${userId}/active`)
    return response.data
  } catch (error) {
    console.log("Error in adminBloodBankActiveFns - ", error)
    return getErrorResponse(error)
  }
}
