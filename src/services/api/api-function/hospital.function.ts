import axios from "axios"
import Cookie from "js-cookie" // CHANGED: needed by changeHospitalPasswordFns
import api from "../api"
import { endpoints } from "../../helper/endpoints"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { BranchPayload, BranchStatus } from "../../../types/type/hospitalType/HospitalBranch.type" // CHANGED (put with the imports)
import type { DepartmentPayload, DepartmentStatus } from "../../../types/type/hospitalType/HospitalDepartment.type" // CHANGED: department body types
import type { WardPayload } from "../../../types/type/hospitalType/HospitalBed.type" // CHANGED: ward body type (put with the imports)
import type { AmbulancePayload, AmbulanceStatusRequest, AmbulanceTripValues } from "../../../types/type/hospitalType/HospitalAmbulance.type" // CHANGED (put with the imports)
import type { BloodStockChangeRequest } from "../../../types/type/hospitalType/HospitalBlood.type" // CHANGED: blood stock body type
import type {
  EmergencyCasePayload,
  EmergencyEditPayload,
  EmergencyStatusBody,
} from "../../../types/type/hospitalType/HospitalEmergency.type" // CHANGED: emergency body types
import type { StaffPayload } from "../../../types/type/hospitalType/HospitalStaff.type" // CHANGED: staff body type
import type { HospitalProfilePayload } from "../../../types/type/hospitalType/HospitalProfile.type" // CHANGED: profile body type
import type { HospitalChangePasswordRequest, HospitalSettingsUpdateRequest } from "../../../types/type/hospitalType/HospitalSettings.type" // CHANGED: settings body types
import type { HospitalRequestStatusBody } from "../../../types/type/hospitalType/HospitalEmergencyRequest.type" // CHANGED

// Same as in auth.function.ts: always return { success, message } even when the call fails
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getHospitalVerificationFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.verification}`)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalVerificationFns - ", error)
    return getErrorResponse(error)
  }
}

// First time (status not-submitted) — CHANGED: multipart body with the PDFs
export const submitHospitalVerificationFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.verification}`, data)
    return response.data
  } catch (error) {
    console.log("Error in submitHospitalVerificationFns - ", error)
    return getErrorResponse(error)
  }
}

// After rejection — CHANGED: multipart body with the PDFs
export const resubmitHospitalVerificationFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.verification}`, data)
    return response.data
  } catch (error) {
    console.log("Error in resubmitHospitalVerificationFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= BRANCHES =================
// CHANGED
export const getBranchesFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.branches}`)
    return response.data
  } catch (error) {
    console.log("Error in getBranchesFns - ", error)
    return getErrorResponse(error)
  }
}

export const createBranchFns = async (data: BranchPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.branches}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createBranchFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateBranchFns = async (id: string, data: BranchPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.branches}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateBranchFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateBranchStatusFns = async (id: string, status: BranchStatus): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.branches}/${id}/status`, { status })
    return response.data
  } catch (error) {
    console.log("Error in updateBranchStatusFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteBranchFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.hospital.branches}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteBranchFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= DEPARTMENTS =================
// CHANGED: department API calls (same style as branches)
export const getDepartmentsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.departments}`)
    return response.data
  } catch (error) {
    console.log("Error in getDepartmentsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createDepartmentFns = async (data: DepartmentPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.departments}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createDepartmentFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateDepartmentFns = async (id: string, data: DepartmentPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.departments}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateDepartmentFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateDepartmentStatusFns = async (id: string, status: DepartmentStatus): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.departments}/${id}/status`, { status })
    return response.data
  } catch (error) {
    console.log("Error in updateDepartmentStatusFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteDepartmentFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.hospital.departments}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteDepartmentFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= BEDS AND ICU =================
// CHANGED: ward API calls (same style as departments)
export const getWardsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.beds}`)
    return response.data
  } catch (error) {
    console.log("Error in getWardsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createWardFns = async (data: WardPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.beds}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createWardFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateWardFns = async (id: string, data: WardPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.beds}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateWardFns - ", error)
    return getErrorResponse(error)
  }
}

// 1 = admit, -1 = discharge
export const changeWardOccupiedFns = async (id: string, change: number): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.beds}/${id}/occupied`, { change })
    return response.data
  } catch (error) {
    console.log("Error in changeWardOccupiedFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteWardFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.hospital.beds}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteWardFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= AMBULANCES =================
// CHANGED: ambulance API calls (same style as wards)
export const getAmbulancesFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.ambulances}`)
    return response.data
  } catch (error) {
    console.log("Error in getAmbulancesFns - ", error)
    return getErrorResponse(error)
  }
}

export const createAmbulanceFns = async (data: AmbulancePayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.ambulances}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateAmbulanceFns = async (id: string, data: AmbulancePayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.ambulances}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

export const dispatchAmbulanceFns = async (id: string, trip: AmbulanceTripValues): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.ambulances}/${id}/dispatch`, trip)
    return response.data
  } catch (error) {
    console.log("Error in dispatchAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

export const completeAmbulanceTripFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.ambulances}/${id}/complete`)
    return response.data
  } catch (error) {
    console.log("Error in completeAmbulanceTripFns - ", error)
    return getErrorResponse(error)
  }
}

export const changeAmbulanceStatusFns = async (id: string, status: AmbulanceStatusRequest["status"]): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.ambulances}/${id}/status`, { status })
    return response.data
  } catch (error) {
    console.log("Error in changeAmbulanceStatusFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteAmbulanceFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.hospital.ambulances}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteAmbulanceFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= BLOOD STOCK =================
// CHANGED: hospital's own blood stock (first call creates all 8 groups with 0 units)
export const getBloodStockFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.bloodStock}`)
    return response.data
  } catch (error) {
    console.log("Error in getBloodStockFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: +1 or -1 unit of one blood group (blood group goes in the body, not the URL)
export const changeBloodStockFns = async (data: BloodStockChangeRequest): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.bloodStock}`, data)
    return response.data
  } catch (error) {
    console.log("Error in changeBloodStockFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: emergency API calls (same style as ambulances)
export const getEmergencyCasesFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.emergency}`)
    return response.data
  } catch (error) {
    console.log("Error in getEmergencyCasesFns - ", error)
    return getErrorResponse(error)
  }
}

export const createEmergencyCaseFns = async (data: EmergencyCasePayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.emergency}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createEmergencyCaseFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateEmergencyCaseFns = async (id: string, data: EmergencyEditPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.emergency}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateEmergencyCaseFns - ", error)
    return getErrorResponse(error)
  }
}

export const assignEmergencyCaseFns = async (
  id: string,
  data: { departmentId: string; assignedDoctor: string },
): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.emergency}/${id}/assign`, data)
    return response.data
  } catch (error) {
    console.log("Error in assignEmergencyCaseFns - ", error)
    return getErrorResponse(error)
  }
}

export const changeEmergencyStatusFns = async (id: string, data: EmergencyStatusBody): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.emergency}/${id}/status`, data)
    return response.data
  } catch (error) {
    console.log("Error in changeEmergencyStatusFns - ", error)
    return getErrorResponse(error)
  }
}

export const changeErStatusFns = async (branchId: string, accepting: boolean): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.emergency}/branches/${branchId}/er-status`, { accepting })
    return response.data
  } catch (error) {
    console.log("Error in changeErStatusFns - ", error)
    return getErrorResponse(error)
  }
}


// ================= STAFF =================
// CHANGED: staff API calls (same style as departments)
export const getStaffFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.staff}`)
    return response.data
  } catch (error) {
    console.log("Error in getStaffFns - ", error)
    return getErrorResponse(error)
  }
}

export const createStaffFns = async (data: StaffPayload): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.staff}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createStaffFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateStaffFns = async (id: string, data: StaffPayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.staff}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateStaffFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteStaffFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.hospital.staff}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteStaffFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= PROFILE ================= // CHANGED

export const getHospitalProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.profile}`)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalProfileFns - ", error)
    return getErrorResponse(error)
  }
}

// JSON body, only editable fields
export const updateHospitalProfileFns = async (data: HospitalProfilePayload): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.profile}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateHospitalProfileFns - ", error)
    return getErrorResponse(error)
  }
}

// multipart body, key "photos"
export const addHospitalPhotosFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.hospital.profilePhotos}`, data)
    return response.data
  } catch (error) {
    console.log("Error in addHospitalPhotosFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteHospitalPhotoFns = async (photoId: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.hospital.profilePhotos}/${photoId}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteHospitalPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= SETTINGS ================= // CHANGED: same as patient settings

export const getHospitalSettingsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.settings}`)
    return response.data
  } catch (error) {
    console.log("Error in getHospitalSettingsFns - ", error)
    return getErrorResponse(error)
  }
}

// JSON body, only the changed fields
export const updateHospitalSettingsFns = async (data: HospitalSettingsUpdateRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.settings}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateHospitalSettingsFns - ", error)
    return getErrorResponse(error)
  }
}

// Backend logs out everywhere after this, so the cookies are removed here
export const changeHospitalPasswordFns = async (data: HospitalChangePasswordRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.hospital.settingsPassword}`, data)

    if (response.data?.success) {
      Cookie.remove("accessToken")
      Cookie.remove("refreshToken")
      Cookie.remove("role")
      Cookie.remove("user")
    }

    return response.data
  } catch (error) {
    console.log("Error in changeHospitalPasswordFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: patient requests to the ER (only open ones)
export const getHospitalEmergencyRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.hospital.emergencyRequests}`, { params: { status: "active" } })
    return response.data
  } catch (error) {
    console.log("Error in getHospitalEmergencyRequestsFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: accept / reject / complete
export const changeHospitalEmergencyRequestStatusFns = async ({ id, ...body }: HospitalRequestStatusBody): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.hospital.emergencyRequests}/${id}/status`, body)
    return response.data
  } catch (error) {
    console.log("Error in changeHospitalEmergencyRequestStatusFns - ", error)
    return getErrorResponse(error)
  }
}
