import axios from "axios"
import api from "../api"
import { endpoints } from "../../helper/endpoints"
import { ADMIN_ALL } from "../../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { AdminEmergencyListParams } from "../../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminAppointmentapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// list with filters + pagination ("all" is not sent)
export const adminEmergencyListFns = async ({
  page,
  limit,
  search,
  hospitalId,
  status,
}: AdminEmergencyListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.emergencyCases, {
      params: {
        page,
        limit,
        search: search.trim() ? search.trim() : undefined,
        hospitalId: hospitalId === ADMIN_ALL ? undefined : hospitalId,
        status: status === ADMIN_ALL ? undefined : status,
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminEmergencyListFns - ", error)
    return getErrorResponse(error)
  }
}
