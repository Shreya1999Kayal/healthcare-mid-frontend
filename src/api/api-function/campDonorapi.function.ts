import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampOutsiderPayload, CampStatusPayload } from "../../types/type/blood/campType/CampDonor.type"

// CHANGED: same as campEventapi.function.ts
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getCampDonorsFns = async (bloodCampId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campDonor.donors}`, { params: { bloodCampId } })
    return response.data
  } catch (error) {
    console.log("Error in getCampDonorsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getCampEligibleDonorsFns = async (bloodCampId: string, bloodGroup: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.campDonor.donors}/eligible`, { params: { bloodCampId, bloodGroup } })
    return response.data
  } catch (error) {
    console.log("Error in getCampEligibleDonorsFns - ", error)
    return getErrorResponse(error)
  }
}

export const addCampOutsiderFns = async (data: CampOutsiderPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.campDonor.donors}/outsiders`, data)
    return response.data
  } catch (error) {
    console.log("Error in addCampOutsiderFns - ", error)
    return getErrorResponse(error)
  }
}

export const inviteCampDonorsFns = async (bloodCampId: string, donorIds: string[]): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.campDonor.donors}/invite`, { bloodCampId, donorIds })
    return response.data
  } catch (error) {
    console.log("Error in inviteCampDonorsFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateCampDonorStatusFns = async (id: string, data: CampStatusPayload): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.campDonor.donors}/${id}/status`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateCampDonorStatusFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: correct units of a donated donor
export const updateCampDonorUnitsFns = async (id: string, unitsDonated: number): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.campDonor.donors}/${id}/units`, { unitsDonated })
    return response.data
  } catch (error) {
    console.log("Error in updateCampDonorUnitsFns - ", error)
    return getErrorResponse(error)
  }
}

export const removeCampDonorFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.campDonor.donors}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in removeCampDonorFns - ", error)
    return getErrorResponse(error)
  }
}
