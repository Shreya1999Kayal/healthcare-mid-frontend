import axios from "axios"
import Cookie from "js-cookie" // CHANGED: needed by changePatientPasswordFns (it was missing)
import api from "../api"
import { endpoints } from "../../services/helper/endpoints"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientProfileRequest } from "../../types/type/patientType/PatientProfile.type"
import type { PatientDoctorFilters, PatientDoctorSlotQuery } from "../../types/type/patientType/PatientDoctor.type"
import type { PatientHospitalFilters } from "../../types/type/patientType/PatientHospital.type"
import type { PatientEmergencyFilters } from "../../types/type/patientType/PatientEmergency.type"
import type { PatientCreateOrderValues, RazorpaySuccessResponse } from "../../types/type/patientType/PatientPayment.type"
import type {
  PatientAddFavoriteRequest, // CHANGED: Saved
  PatientBloodProviderQuery, // CHANGED: Blood requests
  PatientBloodTargetCancel, // CHANGED
  PatientRescheduleValues,
  PatientRecordUpdatePayload,
  PatientReviewFormValues,
} from "../../types/type/patientType/PatientCare.type"
import type { PatientChangePasswordRequest, PatientSettingsUpdateRequest } from "../../types/type/patientType/PatientSettings.type"
import type { CreateEmergencyRequestBody, EmergencyRequestLocationBody } from "../../types/type/patientType/PatientEmergencyRequest.type" // CHANGED

// CHANGED: same as doctor.function.ts - always return { success, message } even when the call fails
const getErrorResponse = (error: unknown): ApiResponse => {
  if (axios.isAxiosError(error) && error.response?.data) {
    return { ...error.response.data, statusCode: error.response.status }
  }
  return { success: false, message: "Something went wrong, please check your connection and try again." }
}

// ================= PROFILE ================= // CHANGED: used by patient.slice

export const getPatientProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.profile}`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientProfileFns - ", error)
    return getErrorResponse(error)
  }
}

// JSON body (name, email, phone come from the account)
export const createPatientProfileFns = async (data: PatientProfileRequest): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.profile}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createPatientProfileFns - ", error)
    return getErrorResponse(error)
  }
}

export const updatePatientProfileFns = async (data: PatientProfileRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.patient.profile}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updatePatientProfileFns - ", error)
    return getErrorResponse(error)
  }
}

export const deletePatientProfileFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.patient.profile}`)
    return response.data
  } catch (error) {
    console.log("Error in deletePatientProfileFns - ", error)
    return getErrorResponse(error)
  }
}

// multipart body, key "photo"
export const uploadPatientPhotoFns = async (data: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.patient.profilePhoto}`, data)
    return response.data
  } catch (error) {
    console.log("Error in uploadPatientPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

export const deletePatientPhotoFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.patient.profilePhoto}`)
    return response.data
  } catch (error) {
    console.log("Error in deletePatientPhotoFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= FIND DOCTORS ================= // CHANGED: used by patientDoctor.slice

// filters go as query params (axios builds ?search=..&city=..&page=..)
export const getPatientDoctorsFns = async (filters: PatientDoctorFilters): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.doctors}`, { params: filters })
    return response.data
  } catch (error) {
    console.log("Error in getPatientDoctorsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPatientDoctorFilterOptionsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.doctors}/filters`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientDoctorFilterOptionsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPatientDoctorByIdFns = async (doctorId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.doctors}/${doctorId}`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientDoctorByIdFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPatientDoctorSlotsFns = async (query: PatientDoctorSlotQuery): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.doctors}/${query.doctorId}/slots`, {
      params: { chamberId: query.chamberId, date: query.date },
    })
    return response.data
  } catch (error) {
    console.log("Error in getPatientDoctorSlotsFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= MY APPOINTMENTS ================= // CHANGED: used by patientAppointment.slice

export const getMyAppointmentsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.appointments}`)
    return response.data
  } catch (error) {
    console.log("Error in getMyAppointmentsFns - ", error)
    return getErrorResponse(error)
  }
}

export const cancelAppointmentFns = async (id: string, cancelReason: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.appointments}/${id}/cancel`, { cancelReason })
    return response.data
  } catch (error) {
    console.log("Error in cancelAppointmentFns - ", error)
    return getErrorResponse(error)
  }
}

// body: chamberId, date, time
export const rescheduleAppointmentFns = async (id: string, values: PatientRescheduleValues): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.appointments}/${id}/reschedule`, values)
    return response.data
  } catch (error) {
    console.log("Error in rescheduleAppointmentFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= DASHBOARD ================= // CHANGED: used by patientDashboard.slice

export const getPatientDashboardFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.dashboard}`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientDashboardFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= PAYMENTS ================= // CHANGED: used by patientPayment.slice

// fee is NOT sent, backend takes it from the chamber
export const createPaymentOrderFns = async (values: PatientCreateOrderValues): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.payments}/create-order`, values)
    return response.data
  } catch (error) {
    console.log("Error in createPaymentOrderFns - ", error)
    return getErrorResponse(error)
  }
}

// body: razorpay_order_id, razorpay_payment_id, razorpay_signature
export const verifyPaymentFns = async (values: RazorpaySuccessResponse): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.payments}/verify`, values)
    return response.data
  } catch (error) {
    console.log("Error in verifyPaymentFns - ", error)
    return getErrorResponse(error)
  }
}

export const reportPaymentFailedFns = async (orderId: string): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.payments}/failed`, { razorpay_order_id: orderId })
    return response.data
  } catch (error) {
    console.log("Error in reportPaymentFailedFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: Payments sidebar section (history + receipt)
export const getMyPaymentsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.payments}`)
    return response.data
  } catch (error) {
    console.log("Error in getMyPaymentsFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: receipt of one paid / refunded payment
export const getPaymentReceiptFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.payments}/${id}/receipt`)
    return response.data
  } catch (error) {
    console.log("Error in getPaymentReceiptFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= FOLLOW-UPS ================= // CHANGED: used by patientFollowUp.slice

export const getMyFollowUpsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.prescriptions}/follow-ups`)
    return response.data
  } catch (error) {
    console.log("Error in getMyFollowUpsFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= FIND HOSPITALS ================= // CHANGED: used by patientHospital.slice

export const getPatientHospitalsFns = async (filters: PatientHospitalFilters): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.hospitals}`, { params: filters })
    return response.data
  } catch (error) {
    console.log("Error in getPatientHospitalsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPatientHospitalFilterOptionsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.hospitals}/filters`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientHospitalFilterOptionsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPatientHospitalByIdFns = async (hospitalId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.hospitals}/${hospitalId}`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientHospitalByIdFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= EMERGENCY ================= // CHANGED: used by patientEmergency.slice (read-only)

export const getPatientEmergencyFns = async (filters: PatientEmergencyFilters): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.emergency}`, { params: filters })
    return response.data
  } catch (error) {
    console.log("Error in getPatientEmergencyFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPatientEmergencyFilterOptionsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.emergency}/filters`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientEmergencyFilterOptionsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getPatientEmergencyByIdFns = async (hospitalId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.emergency}/${hospitalId}`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientEmergencyByIdFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= EMERGENCY REQUESTS ================= // CHANGED: used by patientEmergencyRequest.slice

export const getMyEmergencyRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.emergencyRequests}`)
    return response.data
  } catch (error) {
    console.log("Error in getMyEmergencyRequestsFns - ", error)
    return getErrorResponse(error)
  }
}

export const createEmergencyRequestFns = async (data: CreateEmergencyRequestBody): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.emergencyRequests}`, data)
    return response.data
  } catch (error) {
    console.log("Error in createEmergencyRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const cancelEmergencyRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.emergencyRequests}/${id}/cancel`)
    return response.data
  } catch (error) {
    console.log("Error in cancelEmergencyRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateEmergencyRequestLocationFns = async ({ id, lat, lng }: EmergencyRequestLocationBody): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.emergencyRequests}/${id}/location`, { lat, lng })
    return response.data
  } catch (error) {
    console.log("Error in updateEmergencyRequestLocationFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= MEDICAL RECORDS ================= // CHANGED: used by patientMedicalRecord.slice

// type "all" = no filter, so no ?type is sent
export const getMyRecordsFns = async (type: string): Promise<ApiResponse> => {
  try {
    const url = type && type !== "all" ? `${endpoints.patient.medicalRecords}?type=${type}` : `${endpoints.patient.medicalRecords}`
    const response = await api.get(url)
    return response.data
  } catch (error) {
    console.log("Error in getMyRecordsFns - ", error)
    return getErrorResponse(error)
  }
}

// multipart body, key "file"
export const uploadRecordFns = async (formData: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.medicalRecords}`, formData)
    return response.data
  } catch (error) {
    console.log("Error in uploadRecordFns - ", error)
    return getErrorResponse(error)
  }
}

export const updateRecordFns = async (payload: PatientRecordUpdatePayload): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.medicalRecords}/${payload.id}`, payload.formData)
    return response.data
  } catch (error) {
    console.log("Error in updateRecordFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteRecordFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.patient.medicalRecords}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteRecordFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= REVIEWS ================= // CHANGED: used by patientReview.slice

// completed appointments the patient can still review
export const getReviewAppointmentsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.reviews}/eligible`)
    return response.data
  } catch (error) {
    console.log("Error in getReviewAppointmentsFns - ", error)
    return getErrorResponse(error)
  }
}

// CHANGED: new, approved reviews of one doctor
export const getDoctorReviewsFns = async (doctorId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.reviews}/doctor/${doctorId}`)
    return response.data
  } catch (error) {
    console.log("Error in getDoctorReviewsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getMyReviewsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.reviews}`)
    return response.data
  } catch (error) {
    console.log("Error in getMyReviewsFns - ", error)
    return getErrorResponse(error)
  }
}

// body: appointmentId, rating, comment
export const createReviewFns = async (values: PatientReviewFormValues): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.reviews}`, values)
    return response.data
  } catch (error) {
    console.log("Error in createReviewFns - ", error)
    return getErrorResponse(error)
  }
}

export const deleteReviewFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.patient.reviews}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in deleteReviewFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= SETTINGS ================= // same as doctor settings (unchanged)

export const getPatientSettingsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.settings}`)
    return response.data
  } catch (error) {
    console.log("Error in getPatientSettingsFns - ", error)
    return getErrorResponse(error)
  }
}

// JSON body, only the changed fields
export const updatePatientSettingsFns = async (data: PatientSettingsUpdateRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.patient.settings}`, data)
    return response.data
  } catch (error) {
    console.log("Error in updatePatientSettingsFns - ", error)
    return getErrorResponse(error)
  }
}

// Backend logs out everywhere after this, so the cookies are removed here
export const changePatientPasswordFns = async (data: PatientChangePasswordRequest): Promise<ApiResponse> => {
  try {
    const response = await api.put(`${endpoints.patient.settingsPassword}`, data)

    if (response.data?.success) {
      Cookie.remove("accessToken")
      Cookie.remove("refreshToken")
      Cookie.remove("role")
      Cookie.remove("user")
    }

    return response.data
  } catch (error) {
    console.log("Error in changePatientPasswordFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= PRESCRIPTIONS ================= // patient reads own prescriptions (unchanged)

export const getMyPrescriptionsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.prescriptions}`)
    return response.data
  } catch (error) {
    console.log("Error in getMyPrescriptionsFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= NOTIFICATIONS ================= // CHANGED: in-app notifications

export const getMyNotificationsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.notifications}`)
    return response.data
  } catch (error) {
    console.log("Error in getMyNotificationsFns - ", error)
    return getErrorResponse(error)
  }
}

export const getUnreadCountFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.notifications}/unread-count`)
    return response.data
  } catch (error) {
    console.log("Error in getUnreadCountFns - ", error)
    return getErrorResponse(error)
  }
}

export const markNotificationReadFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.notifications}/${id}/read`)
    return response.data
  } catch (error) {
    console.log("Error in markNotificationReadFns - ", error)
    return getErrorResponse(error)
  }
}

export const markAllNotificationsReadFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.notifications}/read-all`)
    return response.data
  } catch (error) {
    console.log("Error in markAllNotificationsReadFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= SAVED ================= // CHANGED: used by patientFavorite.slice

export const getMyFavoritesFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.favorites}`)
    return response.data
  } catch (error) {
    console.log("Error in getMyFavoritesFns - ", error)
    return getErrorResponse(error)
  }
}

export const getSavedFavoriteIdsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.favorites}/ids`)
    return response.data
  } catch (error) {
    console.log("Error in getSavedFavoriteIdsFns - ", error)
    return getErrorResponse(error)
  }
}

export const addFavoriteFns = async (data: PatientAddFavoriteRequest): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.favorites}`, data)
    return response.data
  } catch (error) {
    console.log("Error in addFavoriteFns - ", error)
    return getErrorResponse(error)
  }
}

export const removeFavoriteFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.delete(`${endpoints.patient.favorites}/${id}`)
    return response.data
  } catch (error) {
    console.log("Error in removeFavoriteFns - ", error)
    return getErrorResponse(error)
  }
}

// ================= BLOOD REQUESTS ================= // CHANGED: hospitals / blood banks / donors, ₹30 each

// params -> axios turns "A+" into "A%2B" (a plain "+" in a URL becomes a space)
export const getBloodProvidersFns = async (query: PatientBloodProviderQuery): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.bloodRequests}/providers`, {
      params: { type: query.type, group: query.group, city: query.city },
    })
    return response.data
  } catch (error) {
    console.log("Error in getBloodProvidersFns - ", error)
    return getErrorResponse(error)
  }
}

export const getBloodDonorContactFns = async (requestId: string, targetId: string): Promise<ApiResponse> => {
  try {
    const response = await api.get(`${endpoints.patient.bloodRequests}/${requestId}/targets/${targetId}/donor-contact`)
    return response.data
  } catch (error) {
    return getErrorResponse(error)
  }
}

export const getMyBloodRequestsFns = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get(endpoints.patient.bloodRequests)
    return response.data
  } catch (error) {
    console.log("Error in getMyBloodRequestsFns - ", error)
    return getErrorResponse(error)
  }
}

// multipart body: fields + "targets" + files "prescription", "testReport"
export const createBloodRequestFns = async (formData: FormData): Promise<ApiResponse> => {
  try {
    const response = await api.post(endpoints.patient.bloodRequests, formData)
    return response.data
  } catch (error) {
    console.log("Error in createBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

export const createBloodOrderFns = async (requestId: string): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.bloodRequests}/${requestId}/create-order`)
    return response.data
  } catch (error) {
    console.log("Error in createBloodOrderFns - ", error)
    return getErrorResponse(error)
  }
}

export const verifyBloodPaymentFns = async (values: RazorpaySuccessResponse): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.bloodRequests}/verify`, values)
    return response.data
  } catch (error) {
    console.log("Error in verifyBloodPaymentFns - ", error)
    return getErrorResponse(error)
  }
}

export const reportBloodPaymentFailedFns = async (orderId: string): Promise<ApiResponse> => {
  try {
    const response = await api.post(`${endpoints.patient.bloodRequests}/failed`, { razorpay_order_id: orderId })
    return response.data
  } catch (error) {
    console.log("Error in reportBloodPaymentFailedFns - ", error)
    return getErrorResponse(error)
  }
}

// all pending providers
export const cancelBloodRequestFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.bloodRequests}/${id}/cancel`)
    return response.data
  } catch (error) {
    console.log("Error in cancelBloodRequestFns - ", error)
    return getErrorResponse(error)
  }
}

// one provider
export const cancelBloodTargetFns = async (payload: PatientBloodTargetCancel): Promise<ApiResponse> => {
  try {
    const response = await api.patch(
      `${endpoints.patient.bloodRequests}/${payload.requestId}/targets/${payload.targetId}/cancel`,
    )
    return response.data
  } catch (error) {
    console.log("Error in cancelBloodTargetFns - ", error)
    return getErrorResponse(error)
  }
}

export const markBloodReceivedFns = async (id: string): Promise<ApiResponse> => {
  try {
    const response = await api.patch(`${endpoints.patient.bloodRequests}/${id}/received`)
    return response.data
  } catch (error) {
    console.log("Error in markBloodReceivedFns - ", error)
    return getErrorResponse(error)
  }
}
