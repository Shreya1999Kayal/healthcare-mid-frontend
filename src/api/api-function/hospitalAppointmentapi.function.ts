import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same as hospitalDoctorapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// all bookings of my doctors at my hospital
export const getHospitalAppointmentsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.hospital.appointments)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalAppointmentsFns - ", error)
    return getErrorResponse(error)
  }
}
