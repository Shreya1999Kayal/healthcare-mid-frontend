import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminDonorListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminBloodBankapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// list with filters + pagination ("all" is not sent)
export const adminDonorListFns = async ({ page, limit, search, bloodGroup, eligibility, status }: AdminDonorListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.donors, {
      params: {
        page,
        limit,
        search: search.trim() ? search.trim() : undefined,
        bloodGroup: bloodGroup === ADMIN_ALL ? undefined : bloodGroup,
        eligibility: eligibility === ADMIN_ALL ? undefined : eligibility,
        status: status === ADMIN_ALL ? undefined : status,
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminDonorListFns - ", error)
    return getErrorResponse(error)
  }
}

// active <-> suspended (no body)
export const adminDonorActiveFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.donors}/${userId}/active`)
    return response.data
  } catch (error) {
    console.log("Error in adminDonorActiveFns - ", error)
    return getErrorResponse(error)
  }
}
