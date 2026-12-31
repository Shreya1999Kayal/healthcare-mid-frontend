import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientRecordParams } from "../../types/type/hospitalType/HospitalPatientRecord.type"

// CHANGED: new file, same as hospitalAppointmentapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getPatientRecordsFns = async (params: PatientRecordParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.hospital.patientRecords, { params })
    return response.data
  } catch (error) {
    console.log("Error in getPatientRecordsFns - ", error)
    return getErrorResponse(error)
  }
}
