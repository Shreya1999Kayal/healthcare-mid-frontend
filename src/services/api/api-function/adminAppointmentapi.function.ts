import axios from "axios"
import api from "../api"
import { endpoints } from "../../helper/endpoints"
import { ADMIN_ALL } from "../../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { AdminAppointmentListParams } from "../../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminUserapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// list with filters + pagination ("all" is not sent)
export const adminAppointmentListFns = async ({
  page,
  limit,
  search,
  doctorId,
  hospitalId,
  status,
}: AdminAppointmentListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.appointments, {
      params: {
        page,
        limit,
        search: search.trim() ? search.trim() : undefined,
        doctorId: doctorId === ADMIN_ALL ? undefined : doctorId,
        hospitalId: hospitalId === ADMIN_ALL ? undefined : hospitalId,
        status: status === ADMIN_ALL ? undefined : status,
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminAppointmentListFns - ", error)
    return getErrorResponse(error)
  }
}
