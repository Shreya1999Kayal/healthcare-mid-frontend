import axios from "axios"
import Cookie from "js-cookie" // CHANGED: clear login cookies after password change
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { ProfileUpdateRequest } from "../../types/type/doctorType/DoctorProfile.type" // CHANGED
import type { ChangePasswordRequest, SettingsUpdateRequest } from "../../types/type/doctorType/DoctorSettings.type" // CHANGED
import type { ChamberRequest } from "../../types/type/doctorType/DoctorChambers.type" // CHANGED
import type { LeaveRequest, ScheduleRequest, SpecialRequest } from "../../types/type/doctorType/DoctorSchedule.type" // CHANGED
import type { DoctorAppointmentStatusPayload } from "../../types/type/doctorType/DoctorAppointments.type"
import type { QueueAction } from "../../types/type/doctorType/DoctorQueue.type"
import type { ConsultationPayload } from "../../types/type/doctorType/DoctorConsultations.type"
import type { PrescriptionFormValues, PrescriptionUpdateRequest } from "../../types/type/doctorType/DoctorPrescriptions.type" // CHANGED


// Same as hospital.function.ts: always return { success, message } even when the call fails
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

export const getDoctorApplicationFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.verification}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorApplicationFns - ", error)
    return getErrorResponse(error)
  }
}

// First time (status not-submitted): multipart body with the PDFs
export const submitDoctorApplicationFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.doctor.verification}`, data)
    return response.data
  } catch (error) {
    console.log("Error in submitDoctorApplicationFns - ", error)
    return getErrorResponse(error)
  }
}

// After rejection: multipart body with the PDFs
export const resubmitDoctorApplicationFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.verification}`, data)
    return response.data
  } catch (error) {
    console.log("Error in resubmitDoctorApplicationFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= PROFILE ================= // CHANGED

export const getDoctorProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.profile}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorProfileFns - ", error)
    return getErrorResponse(error)
  }
}

// JSON body, only editable fields
export const updateDoctorProfileFns = async (data: ProfileUpdateRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.profile}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateDoctorProfileFns - ", error)
    return getErrorResponse(error)
  }
}

// multipart body, key "photo"
export const uploadDoctorPhotoFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.profilePhoto}`, data)
    return response.data
  } catch (error) {
    console.log("Error in uploadDoctorPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteDoctorPhotoFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.doctor.profilePhoto}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteDoctorPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= SETTINGS ================= // CHANGED

export const getDoctorSettingsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.settings}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorSettingsFns - ", error)
    return getErrorResponse(error)
  }
}

// JSON body, only the changed fields
export const updateDoctorSettingsFns = async (data: SettingsUpdateRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.settings}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateDoctorSettingsFns - ", error)
    return getErrorResponse(error)
  }
}

// Backend logs out everywhere after this, so the cookies are removed here
// (same place logoutFns removes them in auth.function.ts)
export const changeDoctorPasswordFns = async (data: ChangePasswordRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.settingsPassword}`, data)

    if (response.data?.success) {
      Cookie.remove("accessToken")
      Cookie.remove("refreshToken")
      Cookie.remove("role")
      Cookie.remove("user")
    }

    return response.data
  } catch (error) {
    console.log("Error in changeDoctorPasswordFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= CHAMBERS ================= // CHANGED: same pattern as Profile / Settings

export const getDoctorChambersFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.chambers}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorChambersFns - ", error)
    return getErrorResponse(error)
  }
}

// Approved hospitals for the "Add chamber" dropdown
export const getChamberHospitalsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.chambers}/hospitals`)
    return response.data
  } catch (error) {
    console.log("Error in getChamberHospitalsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createDoctorChamberFns = async (data: ChamberRequest): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.doctor.chambers}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createDoctorChamberFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateDoctorChamberFns = async (id: string, data: ChamberRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.chambers}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateDoctorChamberFns - ", error)
    return getErrorResponse(error)
  }
}

// Switch on the card: taking bookings on / off
export const toggleChamberAvailabilityFns = async (id: string, available: boolean): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.chambers}/${id}/availability`, { available })
    return response.data
  } catch (error) {
    console.log("Error in toggleChamberAvailabilityFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteDoctorChamberFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.doctor.chambers}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteDoctorChamberFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= SCHEDULE AND SLOTS ================= // CHANGED: same pattern as Chambers

// Weekly schedule + upcoming leaves + special days of one chamber
export const getDoctorScheduleFns = async (chamberId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.schedule}?chamberId=${chamberId}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorScheduleFns - ", error)
    return getErrorResponse(error)
  }
}

// Adds the first time, edits after (backend upsert)
export const saveDoctorScheduleFns = async (chamberId: string, data: ScheduleRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.schedule}/${chamberId}`, data)
    return response.data
  } catch (error) {
    console.log("Error in saveDoctorScheduleFns - ", error)
    return getErrorResponse(error)
  }
}

// date is "yyyy-mm-dd"
export const getDoctorSlotsFns = async (chamberId: string, date: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.schedule}/slots?chamberId=${chamberId}&date=${date}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorSlotsFns - ", error)
    return getErrorResponse(error)
  }
}

// chamberId "all" = every chamber
export const addDoctorLeaveFns = async (data: LeaveRequest): Promise<ApiResponse> => { // CHANGED: type only
  try {
    const response = await api.post(`${endpoints.doctor.schedule}/leaves`, data)
    return response.data
  } catch (error) {
    console.log("Error in addDoctorLeaveFns - ", error)
    return getErrorResponse(error)
  }
}

export const removeDoctorLeaveFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.doctor.schedule}/leaves/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in removeDoctorLeaveFns - ", error)
    return getErrorResponse(error)
  }
}

export const addDoctorSpecialFns = async (data: SpecialRequest): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.doctor.schedule}/specials`, data)
    return response.data
  } catch (error) {
    console.log("Error in addDoctorSpecialFns - ", error)
    return getErrorResponse(error)
  }
}

export const removeDoctorSpecialFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.doctor.schedule}/specials/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in removeDoctorSpecialFns - ", error)
    return getErrorResponse(error)
  }
}

// Patient bookings for this doctor
export const getDoctorAppointmentsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.appointments)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorAppointmentsFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateDoctorAppointmentStatusFns = async (id: string, data: DoctorAppointmentStatusPayload): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.appointments}/${id}/status`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateDoctorAppointmentStatusFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: today's queue
export const getDoctorQueueFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.queue)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorQueueFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: id = appointment id, or chamber id for "call-next"
export const updateDoctorQueueFns = async (action: QueueAction, id: string): Promise<ApiResponse> => {
  try {
    const url =
      action === "call-next" ? `${endpoints.doctor.queue}/call-next/${id}` : `${endpoints.doctor.queue}/${id}/${action}`
    const response = await api.patch(url)
    return response.data
  } catch (error) {
    console.log("Error in updateDoctorQueueFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: patients who booked with this doctor
export const getDoctorPatientsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.patients)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorPatientsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getDoctorPatientDetailsFns = async (patientId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.patients}/${patientId}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorPatientDetailsFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: doctor Consultations
export const getTodayConsultationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.consultations}/today`)
    return response.data
  } catch (error) {
    console.log("Error in getTodayConsultationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPastConsultationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.consultations}/past`)
    return response.data
  } catch (error) {
    console.log("Error in getPastConsultationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getConsultationDetailFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.consultations}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in getConsultationDetailFns - ", error)
    return getErrorResponse(error)
  }
}

export const startConsultationFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.consultations}/${id}/start`)
    return response.data
  } catch (error) {
    console.log("Error in startConsultationFns - ", error)
    return getErrorResponse(error)
  }
}

export const completeConsultationFns = async (id: string, data: ConsultationPayload): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.consultations}/${id}/complete`, data)
    return response.data
  } catch (error) {
    console.log("Error in completeConsultationFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: doctor Prescriptions
export const getDoctorPrescriptionsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.prescriptions)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorPrescriptionsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPendingPrescriptionVisitsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.doctor.prescriptions}/pending`)
    return response.data
  } catch (error) {
    console.log("Error in getPendingPrescriptionVisitsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createDoctorPrescriptionFns = async (data: PrescriptionFormValues): Promise<ApiResponse> => {
  try {
    const response = await api.post(endpoints.doctor.prescriptions, data)
    return response.data
  } catch (error) {
    console.log("Error in createDoctorPrescriptionFns - ", error)
    return getErrorResponse(error)
  }
}
// CHANGED: edit prescription
export const updateDoctorPrescriptionFns = async (id: string, data: PrescriptionUpdateRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.doctor.prescriptions}/${id}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updateDoctorPrescriptionFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: doctor Follow-ups
export const getDoctorFollowUpsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.followUps)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorFollowUpsFns - ", error)
    return getErrorResponse(error)
  }
}

export const remindFollowUpFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.followUps}/${id}/remind`)
    return response.data
  } catch (error) {
    console.log("Error in remindFollowUpFns - ", error)
    return getErrorResponse(error)
  }
}

export const rescheduleFollowUpFns = async (id: string, dueDate: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.followUps}/${id}/reschedule`, { dueDate })
    return response.data
  } catch (error) {
    console.log("Error in rescheduleFollowUpFns - ", error)
    return getErrorResponse(error)
  }
}

export const doneFollowUpFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.doctor.followUps}/${id}/done`)
    return response.data
  } catch (error) {
    console.log("Error in doneFollowUpFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= DASHBOARD ================= // CHANGED: used by doctorDashboard.slice
export const getDoctorDashboardFns = async (chamberId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.doctor.dashboard, { params: { chamberId } })
    return response.data
  } catch (error) {
    console.log("Error in getDoctorDashboardFns - ", error)
    return getErrorResponse(error)
  }
}
