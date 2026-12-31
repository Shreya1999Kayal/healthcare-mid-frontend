import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminDoctorListParams, AdminDoctorSectionRequest } from "../../types/type/adminType/AdminManagement.type" // CHANGED

// CHANGED: new file, same as adminHospitalapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// list with filters + pagination ("all" is not sent)
export const adminDoctorListFns = async ({ page, limit, search, specialisation, status }: AdminDoctorListParams): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.admin.doctors, {
      params: {
        page,
        limit,
        search: search.trim() ? search.trim() : undefined,
        specialisation: specialisation === ADMIN_ALL ? undefined : specialisation,
        status: status === ADMIN_ALL ? undefined : status,
      },
    })
    return response.data
  } catch (error) {
    console.log("Error in adminDoctorListFns - ", error)
    return getErrorResponse(error)
  }
}

// active <-> inactive (no body)
export const adminDoctorActiveFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.admin.doctors}/${userId}/active`)
    return response.data
  } catch (error) {
    console.log("Error in adminDoctorActiveFns - ", error)
    return getErrorResponse(error)
  }
}

// permanent delete
export const adminDoctorDeleteFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.admin.doctors}/${userId}`)
    return response.data
  } catch (error) {
    console.log("Error in adminDoctorDeleteFns - ", error)
    return getErrorResponse(error)
  }
}

// Overview tab
export const adminDoctorDetailsFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.doctors}/${userId}`)
    return response.data
  } catch (error) {
    console.log("Error in adminDoctorDetailsFns - ", error)
    return getErrorResponse(error)
  }
}

// Chambers tab
export const adminDoctorChambersFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.doctors}/${userId}/chambers`)
    return response.data
  } catch (error) {
    console.log("Error in adminDoctorChambersFns - ", error)
    return getErrorResponse(error)
  }
}

// Schedule tab (one chamber)
export const adminDoctorScheduleFns = async ({ userId, chamberId }: { userId: string; chamberId: string }): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.doctors}/${userId}/schedule`, { params: { chamberId } })
    return response.data
  } catch (error) {
    console.log("Error in adminDoctorScheduleFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: one function for all new sections, only the end of the URL is different
export const adminDoctorSectionFns = async ({ userId, section }: AdminDoctorSectionRequest): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.doctors}/${userId}/${section}`)
    return response.data
  } catch (error) {
    console.log("Error in adminDoctorSectionFns - ", error)
    return getErrorResponse(error)
  }
}
