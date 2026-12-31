import type {
  PatientRecord,
  PatientRecordPagination,
  PatientRecordStats,
} from "../../type/hospitalType/HospitalPatientRecord.type"

// CHANGED: new file, everything in Redux (no useState)
export interface HospitalPatientRecordState {
  isLoading: boolean
  isError: string | null
  records: PatientRecord[]
  stats: PatientRecordStats
  search: string
  status: string // "" = all
  pagination: PatientRecordPagination
}
