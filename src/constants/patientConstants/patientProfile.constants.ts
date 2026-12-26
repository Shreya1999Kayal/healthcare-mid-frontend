import type { PatientProfileValues } from "../../types/type/patientType/PatientDashboard.type"

// Empty form (Add profile)
export const emptyPatientProfileForm: PatientProfileValues = {
  name: "",
  email: "",
  phone: "",
  age: "",
  gender: "",
  bloodGroup: "",
  address: "",
  emergencyName: "",
  emergencyPhone: "",
}

// Same rules as backend uploadMiddleware
export const PATIENT_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const PATIENT_PHOTO_MAX_SIZE = 4 * 1024 * 1024 // CHANGED: 4 MB, same as backend
