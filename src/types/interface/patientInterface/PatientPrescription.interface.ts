import type { PatientPrescriptionData } from "../../type/patientType/PatientCare.type"

// CHANGED: new file, Prescriptions state (everything in Redux, no useState)
export interface PatientPrescriptionState {
  prescriptions: PatientPrescriptionData[]
  isLoading: boolean
  error: string | null
  viewId: string // prescription modal ("" = closed)
}
