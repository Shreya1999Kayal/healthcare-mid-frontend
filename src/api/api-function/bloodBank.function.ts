import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodGroup } from "../../types/type/public/Blood.type" // CHANGED
import type { BloodBankProfileDetails } from "../../types/type/blood/bloodBankType/BloodBankProfile.type" // CHANGED (put with the imports)
import type { BloodBankPasswordValues } from "../../types/type/blood/bloodBankType/BloodBankSettings.type" // CHANGED

// Same as hospital.function.ts: always return { success, message } even when the call fails
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getBloodBankVerificationFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.bloodBank.verification}`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankVerificationFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: approved hospitals for the "Linked hospital" dropdown
export const getBloodBankHospitalsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.bloodBank.hospitals)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankHospitalsFns - ", error)
    return getErrorResponse(error)
  }
}

// First time (status not-submitted)
export const submitBloodBankVerificationFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.bloodBank.verification}`, data)
    return response.data
  } catch (error) {
    console.log("Error in submitBloodBankVerificationFns - ", error)
    return getErrorResponse(error)
  }
}

// After rejection
export const resubmitBloodBankVerificationFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.bloodBank.verification}`, data)
    return response.data
  } catch (error) {
    console.log("Error in resubmitBloodBankVerificationFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: blood inventory (all groups start at 0, saved in the backend)
export const getBloodInventoryFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.bloodBank.inventory}`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodInventoryFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: save total units of one blood group
export const updateBloodUnitsFns = async (data: { group: BloodGroup; totalUnits: number }): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.inventory}/units`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateBloodUnitsFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: save the low stock limit from Settings
export const updateLowStockLimitFns = async (data: { lowStockLimit: number }): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.inventory}/low-limit`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateLowStockLimitFns - ", error)
    return getErrorResponse(error)
  }
}


// ================= PROFILE ================= (CHANGED)
export const getBloodBankProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.bloodBank.profile}`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankProfileFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateBloodBankProfileFns = async (data: BloodBankProfileDetails): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.bloodBank.profile}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateBloodBankProfileFns - ", error)
    return getErrorResponse(error)
  }
}

// key "photo" = backend multer name
export const uploadBloodBankPhotoFns = async (photo: File): Promise<ApiResponse> => {
  try {
    const formData = new FormData()
    formData.append("photo", photo)
    const response = await api.put(`${endpoints.bloodBank.profilePhoto}`, formData)
    return response.data
  } catch (error) {
    console.log("Error in uploadBloodBankPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteBloodBankPhotoFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.bloodBank.profilePhoto}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteBloodBankPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= BLOOD REQUESTS ================= (CHANGED)
export const getBloodBankRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.bloodBank.requests}`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankRequestsFns - ", error)
    return getErrorResponse(error)
  }
}

export const acceptBloodRequestFns = async (requestId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.requests}/${requestId}/accept`)
    return response.data
  } catch (error) {
    console.log("Error in acceptBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const rejectBloodRequestFns = async (requestId: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.requests}/${requestId}/reject`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in rejectBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: new - cancel a hospital request after accepting
export const cancelBloodRequestFns = async (requestId: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.requests}/${requestId}/cancel`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in cancelBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const deliverBloodRequestFns = async (requestId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.requests}/${requestId}/deliver`)
    return response.data
  } catch (error) {
    console.log("Error in deliverBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: Reports page
export const getBloodBankReportsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.bloodBank.reports}`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankReportsFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: change password (backend logs out everywhere on success)
export const changeBloodBankPasswordFns = async (data: BloodBankPasswordValues): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.bloodBank.settingsPassword}`, data)
    return response.data
  } catch (error) {
    console.log("Error in changeBloodBankPasswordFns - ", error)
    return getErrorResponse(error)
  }
}
