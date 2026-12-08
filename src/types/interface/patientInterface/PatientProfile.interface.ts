import type { PatientProfileErrors, PatientProfileValues } from "../../type/patientType/PatientDashboard.type"
import type { ApiPatientProfile } from "../../type/patientType/PatientProfile.type"

export interface PatientState {
  profile: ApiPatientProfile | null // null = not loaded yet
  isProfileLoading: boolean
  isProfileSaving: boolean
  isPhotoLoading: boolean
  profileError: string | null
  profileMessage: string
  isProfileEditing: boolean // form open (in Redux, no useState)
  profileForm: PatientProfileValues
  profileErrors: PatientProfileErrors
}
