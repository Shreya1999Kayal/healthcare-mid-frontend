import type { HospitalDoctor } from "../../type/hospitalType/HospitalDoctor.type"

// CHANGED: whole file replaced
export interface HospitalDoctorState {
  isLoading: boolean
  isError: string | null
  hospitalDoctors: HospitalDoctor[]
  verifiedDoctors: HospitalDoctor[]
  isPickerOpen: boolean // "Add doctor" card (kept in Redux, no useState)
  isPickerLoading: boolean
  search: string // search on my doctors
  pickerSearch: string // search inside "Add doctor"
  message: string
  busyId: string // doctor being added / removed (its button is disabled)
}

export interface HospitalDoctorsTableProps {
  doctors: HospitalDoctor[]
  busyId: string
  onRemove: (doctor: HospitalDoctor) => void
}
