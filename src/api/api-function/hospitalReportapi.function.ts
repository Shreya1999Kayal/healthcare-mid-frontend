import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { ReportPeriod } from "../../types/type/hospitalType/HospitalReport.type"

// CHANGED: new file, same as hospitalAppointmentapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// report of my hospital for one period
export const getHospitalReportFns = async (period: ReportPeriod): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.hospital.reports, { params: { period } })
    return response.data
  } catch (error) {
    console.log("Error in getHospitalReportFns - ", error)
    return getErrorResponse(error)
  }
}
