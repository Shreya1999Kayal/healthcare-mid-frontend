import type { PatientFollowUp, PatientFollowUpTab } from "../../type/patientType/PatientCare.type"

// CHANGED: new file, Follow-ups state (everything in Redux, no useState)
export interface PatientFollowUpState {
  followUps: PatientFollowUp[]
  isLoading: boolean
  error: string | null
  tab: PatientFollowUpTab
  viewId: string // prescription modal ("" = closed)
}

export interface PatientFollowUpCardProps {
  followUp: PatientFollowUp
  patientId: string // for the Book follow-up link
  onViewPrescription: (id: string) => void
}
