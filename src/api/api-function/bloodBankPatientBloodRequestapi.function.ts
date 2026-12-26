import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"

// CHANGED: new file, same as hospitalPatientBloodRequestapi.function.ts but for the blood bank
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getBloodBankPatientRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.bloodBank.patientRequests)
    return response.data
  } catch (error) {
    console.log("Error in getBloodBankPatientRequestsFns - ", error)
    return getErrorResponse(error)
  }
}

export const acceptBloodBankPatientRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.patientRequests}/${id}/accept`)
    return response.data
  } catch (error) {
    console.log("Error in acceptBloodBankPatientRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const rejectBloodBankPatientRequestFns = async (id: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.patientRequests}/${id}/reject`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in rejectBloodBankPatientRequestFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: new - cancel a patient request after accepting
export const cancelBloodBankPatientRequestFns = async (id: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.patientRequests}/${id}/cancel`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in cancelBloodBankPatientRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const dispatchBloodBankPatientRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.patientRequests}/${id}/dispatch`)
    return response.data
  } catch (error) {
    console.log("Error in dispatchBloodBankPatientRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const deliverBloodBankPatientRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.bloodBank.patientRequests}/${id}/deliver`)
    return response.data
  } catch (error) {
    console.log("Error in deliverBloodBankPatientRequestFns - ", error)
    return getErrorResponse(error)
  }
}
