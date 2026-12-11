import axios from "axios"
import api from "../api"
import { endpoints } from "../../helper/endpoints"
import { ADMIN_ALL } from "../../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { AdminUserListParams } from "../../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminDoctorapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// list with filters + pagination ("all" is not sent)
export const adminUserListFns = async ({ page, limit, search, role, status }: AdminUserListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.users, {
      params: {
        page,
        limit,
        search: search.trim() ? search.trim() : undefined,
        role: role === ADMIN_ALL ? undefined : role,
        status: status === ADMIN_ALL ? undefined : status,
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminUserListFns - ", error)
    return getErrorResponse(error)
  }
}

// block <-> unblock (no body)
export const adminUserBlockFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.users}/${userId}/block`)
    return response.data
  } catch (error) {
    console.log("Error in adminUserBlockFns - ", error)
    return getErrorResponse(error)
  }
}
