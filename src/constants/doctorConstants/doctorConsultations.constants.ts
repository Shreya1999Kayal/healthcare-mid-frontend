import type { ConsultationFormValues } from "../../types/type/doctorType/DoctorConsultations.type"

// CHANGED: mock doctorConsultations + consultableStatuses removed (API sends the list)
export const initialConsultationForm: ConsultationFormValues = {
  symptoms: "",
  observations: "",
  notes: "",
  diagnosis: "",
  testsAdvised: "",
  followUpDate: "",
}