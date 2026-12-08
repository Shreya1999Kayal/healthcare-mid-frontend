import type {
  PatientChangePasswordRequest,
  PatientLanguage,
  PatientSettings,
  PatientSettingSwitch,
} from "../../types/type/patientType/PatientSettings.type"

// CHANGED: new file, same names as the backend body
export const initialPatientPasswordForm: PatientChangePasswordRequest = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
}

export const patientPasswordFields: { name: keyof PatientChangePasswordRequest; label: string }[] = [
  { name: "currentPassword", label: "Current password" },
  { name: "newPassword", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
]

export const PATIENT_PASSWORD_HINT =
  "8 to 32 characters, with a capital letter, a small letter, a number and a special character. No spaces."

// must match APP_LANGUAGES in the backend constants
export const patientLanguageOptions: PatientLanguage[] = ["English", "Hindi", "Bengali"]

// same as the backend model defaults
export const defaultPatientPreferences: PatientSettings = {
  language: "English",
  shareRecordsWithDoctor: true,
}

export const patientPreferenceSwitches: PatientSettingSwitch[] = [
  {
    key: "shareRecordsWithDoctor",
    label: "Share medical records with my doctors",
    hint: "Doctors you book can see your uploaded records.",
  },
]
