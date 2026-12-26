import axios from "axios"
import Cookie from "js-cookie"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminChangePasswordRequest } from "../../types/type/adminType/AdminDashboard.type"

// CHANGED: new file, same style as admin.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getAdminProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.admin.profile}`)
    return response.data
  } catch (error) {
    console.log("Error in getAdminProfileFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateAdminProfileFns = async (name: string): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.admin.profile}`, { name })
    return response.data
  } catch (error) {
    console.log("Error in updateAdminProfileFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateAdminPhotoFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.admin.profile}/photo`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateAdminPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteAdminPhotoFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.admin.profile}/photo`)
    return response.data
  } catch (error) {
    console.log("Error in deleteAdminPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

// same as changePatientPasswordFns: server logged out everywhere, so clear the cookies
export const changeAdminPasswordFns = async (data: AdminChangePasswordRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.admin.profile}/password`, data)

    if (response.data?.success) {
      Cookie.remove("accessToken")
      Cookie.remove("refreshToken")
      Cookie.remove("role")
      Cookie.remove("user")
    }

    return response.data
  } catch (error) {
    console.log("Error in changeAdminPasswordFns - ", error)
    return getErrorResponse(error)
  }
}
