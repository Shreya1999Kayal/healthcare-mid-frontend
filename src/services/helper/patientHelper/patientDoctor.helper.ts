import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  ApiPatientDoctorDetails,
  ApiPatientDoctorList,
  PatientDoctorFilterOptions,
  PatientDoctorSlotPreview,
} from "../../../types/type/patientType/PatientDoctor.type"

// CHANGED: new file, Find Doctors helpers

// Each API puts its data in response.data
export const getDoctorListFromResponse = (response: ApiResponse) => response.data as ApiPatientDoctorList

export const getFilterOptionsFromResponse = (response: ApiResponse) => response.data as PatientDoctorFilterOptions

export const getDoctorFromResponse = (response: ApiResponse) => {
  const data = response.data as { doctor: ApiPatientDoctorDetails }
  return data.doctor
}

export const getSlotPreviewFromResponse = (response: ApiResponse) => response.data as PatientDoctorSlotPreview

// Today as "yyyy-mm-dd" in the browser's own time (date input needs this format)
export const getPatientTodayIso = () => {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, "0")
  const day = String(today.getDate()).padStart(2, "0")
  return `${today.getFullYear()}-${month}-${day}`
}

// 0 -> "—", 500 -> "₹500"
export const formatPatientFee = (fee: number) => (fee ? `₹${fee}` : "—")

// ["Kolkata", "Howrah"] -> "Kolkata, Howrah"
export const joinOrDash = (items: string[]) => (items.length > 0 ? items.join(", ") : "—")
