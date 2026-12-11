import type { RefObject } from "react"
import type {
  PatientBloodChosen,
  PatientBloodFileKey,
  PatientBloodFiles,
  PatientBloodPayStatus,
  PatientBloodProvider,
  PatientBloodRequest,
  PatientBloodRequestErrors,
  PatientBloodRequestValues,
  PatientBloodTargetType,
} from "../../type/patientType/PatientCare.type"

// CHANGED: 2 steps + providers + Razorpay (everything in Redux, no useState)
export interface PatientBloodRequestState {
  requests: PatientBloodRequest[]
  isLoading: boolean
  error: string | null
  statusFilter: string // PATIENT_ALL or one status
  message: string // success banner

  // form (step 1)
  formOpen: boolean
  step: 1 | 2
  form: PatientBloodRequestValues
  formErrors: PatientBloodRequestErrors
  fileNames: Record<PatientBloodFileKey, string> // only names, files stay in a ref

  // providers (step 2)
  providerTab: PatientBloodTargetType
  providers: PatientBloodProvider[]
  providersLoading: boolean
  providersError: string | null
  chosen: PatientBloodChosen[]

  // payment
  draftId: string // saved request waiting for payment ("" = not saved yet)
  payStatus: PatientBloodPayStatus
  saveError: string | null
}

// CHANGED: step 1 and step 2 share the files ref from the page
export interface PatientBloodFilesProps {
  filesRef: RefObject<PatientBloodFiles>
}

export interface PatientBloodRequestCardProps {
  request: PatientBloodRequest
}
