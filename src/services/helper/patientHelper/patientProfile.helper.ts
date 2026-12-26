import { PATIENT_PHOTO_MAX_SIZE, PATIENT_PHOTO_TYPES } from "../../../constants/patientConstants/patientProfile.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { PatientProfileValues } from "../../../types/type/patientType/PatientDashboard.type"
import type { ApiPatientProfile, PatientProfileRequest } from "../../../types/type/patientType/PatientProfile.type"

// Every patient profile API sends back { profile }
export const getPatientProfileFromResponse = (response: ApiResponse) => {
  const data = response.data as { profile: ApiPatientProfile }
  return data.profile
}

// Backend profile -> form text (age 0 = not added -> empty box)
export const toPatientProfileForm = (profile: ApiPatientProfile): PatientProfileValues => ({
  name: profile.name,
  email: profile.email,
  phone: profile.phone,
  age: profile.isAdded ? String(profile.age) : "",
  gender: profile.gender,
  bloodGroup: profile.bloodGroup,
  address: profile.address,
  emergencyName: profile.emergencyName,
  emergencyPhone: profile.emergencyPhone,
})

// Form text -> POST / PUT body
export const toPatientProfileRequest = (form: PatientProfileValues): PatientProfileRequest => ({
  age: Number(form.age),
  gender: form.gender,
  bloodGroup: form.bloodGroup,
  address: form.address.trim(),
  emergencyName: form.emergencyName.trim(),
  emergencyPhone: form.emergencyPhone.trim(),
})

// Picked file -> multipart body (key = backend multer name "photo")
export const toPatientPhotoFormData = (file: File) => {
  const formData = new FormData()
  formData.append("photo", file)
  return formData
}

// Same check as backend uploadMiddleware, "" means OK
export const getPatientPhotoError = (file: File) => {
  if (!PATIENT_PHOTO_TYPES.includes(file.type)) return "Only JPG, PNG or WEBP images are allowed."
  if (file.size > PATIENT_PHOTO_MAX_SIZE) return "Photo must be 4 MB or smaller." // CHANGED
  return ""
}
