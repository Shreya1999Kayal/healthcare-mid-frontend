import axios from "axios"
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BranchPayload, BranchStatus } from "../../types/type/hospitalType/HospitalBranch.type"
import type { DepartmentPayload, DepartmentStatus } from "../../types/type/hospitalType/HospitalDepartment.type"
import type { WardPayload } from "../../types/type/hospitalType/HospitalBed.type"
import type { AmbulancePayload, AmbulanceStatusRequest, AmbulanceTripValues } from "../../types/type/hospitalType/HospitalAmbulance.type" // CHANGED

// CHANGED: new file. Same calls as hospital.function.ts, but under /admin/hospitals/:userId

const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// "/admin/hospitals/<userId>"
const hospitalUrl = (userId: string) => `${endpoints.admin.hospitals}/${userId}`

// ================= OVERVIEW =================
export const adminHospitalDetailsFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(hospitalUrl(userId))
    return response.data
  } catch (error) {
    console.log("Error in adminHospitalDetailsFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= BRANCHES =================
export const adminGetBranchesFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${hospitalUrl(userId)}/branches`)
    return response.data
  } catch (error) {
    console.log("Error in adminGetBranchesFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminCreateBranchFns = async (userId: string, data: BranchPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${hospitalUrl(userId)}/branches`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminCreateBranchFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminUpdateBranchFns = async (userId: string, id: string, data: BranchPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${hospitalUrl(userId)}/branches/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminUpdateBranchFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminUpdateBranchStatusFns = async (userId: string, id: string, status: BranchStatus): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/branches/${id}/status`, { status })
    return response.data
  } catch (error) {
    console.log("Error in adminUpdateBranchStatusFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminDeleteBranchFns = async (userId: string, id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${hospitalUrl(userId)}/branches/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in adminDeleteBranchFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= DEPARTMENTS =================
export const adminGetDepartmentsFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${hospitalUrl(userId)}/departments`)
    return response.data
  } catch (error) {
    console.log("Error in adminGetDepartmentsFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminCreateDepartmentFns = async (userId: string, data: DepartmentPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${hospitalUrl(userId)}/departments`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminCreateDepartmentFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminUpdateDepartmentFns = async (userId: string, id: string, data: DepartmentPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${hospitalUrl(userId)}/departments/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminUpdateDepartmentFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminUpdateDepartmentStatusFns = async (
  userId: string,
  id: string,
  status: DepartmentStatus,
): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/departments/${id}/status`, { status })
    return response.data
  } catch (error) {
    console.log("Error in adminUpdateDepartmentStatusFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminDeleteDepartmentFns = async (userId: string, id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${hospitalUrl(userId)}/departments/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in adminDeleteDepartmentFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= BEDS AND ICU =================
export const adminGetWardsFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${hospitalUrl(userId)}/beds`)
    return response.data
  } catch (error) {
    console.log("Error in adminGetWardsFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminCreateWardFns = async (userId: string, data: WardPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${hospitalUrl(userId)}/beds`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminCreateWardFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminUpdateWardFns = async (userId: string, id: string, data: WardPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${hospitalUrl(userId)}/beds/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminUpdateWardFns - ", error)
    return getErrorResponse(error)
  }
}

// 1 = admit, -1 = discharge
export const adminChangeWardOccupiedFns = async (userId: string, id: string, change: number): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/beds/${id}/occupied`, { change })
    return response.data
  } catch (error) {
    console.log("Error in adminChangeWardOccupiedFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminDeleteWardFns = async (userId: string, id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${hospitalUrl(userId)}/beds/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in adminDeleteWardFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= AMBULANCES ================= (CHANGED: same as hospital.function.ts, with userId)
export const adminGetAmbulancesFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${hospitalUrl(userId)}/ambulances`)
    return response.data
  } catch (error) {
    console.log("Error in adminGetAmbulancesFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminCreateAmbulanceFns = async (userId: string, data: AmbulancePayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${hospitalUrl(userId)}/ambulances`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminCreateAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminUpdateAmbulanceFns = async (userId: string, id: string, data: AmbulancePayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${hospitalUrl(userId)}/ambulances/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in adminUpdateAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminDispatchAmbulanceFns = async (userId: string, id: string, trip: AmbulanceTripValues): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/ambulances/${id}/dispatch`, trip)
    return response.data
  } catch (error) {
    console.log("Error in adminDispatchAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminCompleteAmbulanceTripFns = async (userId: string, id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/ambulances/${id}/complete`)
    return response.data
  } catch (error) {
    console.log("Error in adminCompleteAmbulanceTripFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminChangeAmbulanceStatusFns = async (
  userId: string,
  id: string,
  status: AmbulanceStatusRequest["status"],
): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/ambulances/${id}/status`, { status })
    return response.data
  } catch (error) {
    console.log("Error in adminChangeAmbulanceStatusFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminDeleteAmbulanceFns = async (userId: string, id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${hospitalUrl(userId)}/ambulances/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in adminDeleteAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= DOCTORS =================
// CHANGED: new
export const adminGetHospitalDoctorsFns = async (userId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${hospitalUrl(userId)}/doctors`)
    return response.data
  } catch (error) {
    console.log("Error in adminGetHospitalDoctorsFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminApproveHospitalDoctorFns = async (userId: string, linkId: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/doctors/${linkId}/approve`)
    return response.data
  } catch (error) {
    console.log("Error in adminApproveHospitalDoctorFns - ", error)
    return getErrorResponse(error)
  }
}

export const adminRejectHospitalDoctorFns = async (userId: string, linkId: string, reason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${hospitalUrl(userId)}/doctors/${linkId}/reject`, { reason })
    return response.data
  } catch (error) {
    console.log("Error in adminRejectHospitalDoctorFns - ", error)
    return getErrorResponse(error)
  }
}
