import type {
  ConsultationDetail,
  ConsultationFormValues,
  ConsultationItem,
  PastConsultation,
} from "../../type/doctorType/DoctorConsultations.type"

// CHANGED: props use API data, chambers list not needed (chamberName comes from the API)
export interface ConsultationPatientListProps {
  appointments: ConsultationItem[]
  selectedId?: string
  onSelect: (appointmentId: string) => void
}

export interface PatientSummaryProps {
  detail: ConsultationDetail
}

export interface ConsultationFormProps {
  appointment: ConsultationItem
  isSaving: boolean
  onStart: () => void
  onComplete: (values: ConsultationFormValues) => void
}

export interface PastConsultationsProps {
  consultations: PastConsultation[]
}

// CHANGED: redux state
export interface DoctorConsultationState {
  today: ConsultationItem[]
  past: PastConsultation[]
  detail: ConsultationDetail | null
  isLoading: boolean
  detailLoading: boolean
  isSaving: boolean
  error: string | null
}