import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminBloodRequestListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminDonorapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// "all" is not sent
const skipAll = (value: string) => (value === ADMIN_ALL ? undefined : value)

// list with filters + pagination (view only)
export const adminBloodRequestListFns = async (params: AdminBloodRequestListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.bloodRequests, {
      params: {
        page: params.page,
        limit: params.limit,
        search: params.search.trim() ? params.search.trim() : undefined,
        status: skipAll(params.status),
        bloodGroup: skipAll(params.bloodGroup),
        urgency: skipAll(params.urgency),
        source: skipAll(params.source),
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminBloodRequestListFns - ", error)
    return getErrorResponse(error)
  }
}
