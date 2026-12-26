import type { HospitalDoctor, HospitalDoctorRequest } from "../../type/hospitalType/HospitalDoctor.type" // CHANGED: + HospitalDoctorRequest

export interface HospitalDoctorState {
  isLoading: boolean
  isError: string | null
  hospitalDoctors: HospitalDoctor[]
  doctorRequests: HospitalDoctorRequest[] // CHANGED: pending + rejected requests
  verifiedDoctors: HospitalDoctor[]
  isPickerOpen: boolean
  isPickerLoading: boolean
  search: string
  pickerSearch: string
  message: string
  busyId: string
}

export interface HospitalDoctorsTableProps {
  doctors: HospitalDoctor[]
  busyId: string
  onRemove: (doctor: HospitalDoctor) => void
}

// CHANGED: new - Requests card on the Doctors page
export interface HospitalDoctorRequestsProps {
  requests: HospitalDoctorRequest[]
  busyId: string
  onCancel: (request: HospitalDoctorRequest) => void
  onResend: (request: HospitalDoctorRequest) => void
}
