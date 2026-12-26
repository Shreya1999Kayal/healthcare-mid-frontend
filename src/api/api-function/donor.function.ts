import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonorProfileDetails } from "../../types/type/blood/donorType/DonorProfile.type"
import type { DonorPasswordValues } from "../../types/type/blood/donorType/DonorSettings.type"

const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getDonorVerificationFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.donor.verification)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const saveDonorVerificationFns = async (formData: FormData, resubmit: boolean): Promise<ApiResponse> => {
  try {
    const response = resubmit
      ? await api.put(endpoints.donor.verification, formData)
      : await api.post(endpoints.donor.verification, formData)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const getDonorProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.donor.profile)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const saveDonorProfileFns = async (profile: DonorProfileDetails): Promise<ApiResponse> => {
  try {
    const response = await api.put(endpoints.donor.profile, profile)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const uploadDonorProfilePhotoFns = async (photo: File): Promise<ApiResponse> => {
  try {
    const formData = new FormData()
    formData.append("photo", photo)
    const response = await api.put(endpoints.donor.profilePhoto, formData)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const deleteDonorProfilePhotoFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.delete(endpoints.donor.profilePhoto)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const changeDonorPasswordFns = async (values: DonorPasswordValues): Promise<ApiResponse> => {
  try {
    const response = await api.put(endpoints.donor.settingsPassword, values)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const markDonorBloodRequestDonatedFns = async (requestId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.donor.bloodRequests}/${requestId}/donated`)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const getDonorBloodRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.donor.bloodRequests)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const acceptDonorBloodRequestFns = async (targetId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.donor.bloodRequests}/${targetId}/accept`)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

// CHANGED: cancel after accepting
export const cancelDonorBloodRequestFns = async (targetId: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.donor.bloodRequests}/${targetId}/cancel`, { reason })
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const rejectDonorBloodRequestFns = async (targetId: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.donor.bloodRequests}/${targetId}/reject`, { reason })
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}
