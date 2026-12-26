import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same as adminDoctorapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// doctors in my hospital
export const getHospitalDoctorsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.hospital.doctors)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalDoctorsFns - ", error)
    return getErrorResponse(error)
  }
}

// admin-verified doctors not yet added
export const getVerifiedDoctorsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.doctors}/verified`)
    return response.data
  } catch (error) {
    console.log("Error in getVerifiedDoctorsFns - ", error)
    return getErrorResponse(error)
  }
}

// add (no body)
export const addHospitalDoctorFns = async (doctorId: string): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.doctors}/${doctorId}`)
    return response.data
  } catch (error) {
    console.log("Error in addHospitalDoctorFns - ", error)
    return getErrorResponse(error)
  }
}

// remove
export const removeHospitalDoctorFns = async (doctorId: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.hospital.doctors}/${doctorId}`)
    return response.data
  } catch (error) {
    console.log("Error in removeHospitalDoctorFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: new - my requests waiting for admin / rejected
export const getHospitalDoctorRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.doctors}/requests`)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalDoctorRequestsFns - ", error)
    return getErrorResponse(error)
  }
}
