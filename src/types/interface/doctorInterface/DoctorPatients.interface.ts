import type { DoctorPatientDetail, DoctorPatientRow } from "../../type/doctorType/DoctorPatients.type"

export interface PatientsTableProps {
  patients: DoctorPatientRow[]
  onView: (patientId: string) => void
}

export interface PatientDetailsModalProps {
  details: DoctorPatientDetail | null
  isLoading: boolean
  error: string | null
  onClose: () => void
}

export interface DoctorPatientState {
  patients: DoctorPatientRow[]
  isLoading: boolean
  error: string | null
  details: DoctorPatientDetail | null
  detailsLoading: boolean
  detailsError: string | null
}