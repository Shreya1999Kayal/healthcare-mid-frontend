import type {
  PatientRecord,
  PatientRecordErrors,
  PatientRecordFormMode,
  PatientRecordValues,
} from "../../type/patientType/PatientCare.type"

// CHANGED: new file, Medical Records state (everything in Redux, no useState)
export interface PatientMedicalRecordState {
  records: PatientRecord[]
  isLoading: boolean
  error: string | null
  typeFilter: string // PATIENT_ALL or one record type (sent to API)
  fromDate: string // filtered in the browser
  formMode: PatientRecordFormMode
  editId: string
  form: PatientRecordValues
  formErrors: PatientRecordErrors
  fileName: string // chosen file's name (the File itself stays in a useRef)
  isSaving: boolean
  saveError: string | null
  message: string // success banner
  deleteId: string // delete dialog ("" = closed)
  isDeleting: boolean
}

export interface PatientRecordDeleteDialogProps {
  record: PatientRecord
  onConfirm: () => void
  onClose: () => void
}
