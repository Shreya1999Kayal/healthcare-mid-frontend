import type {
  BloodBankOption,
  BloodGroup,
  BloodRequestFormValues,
  BloodStockItem,
  HospitalBloodRequest,
  HospitalPatientBloodRequest, // CHANGED
} from "../../type/hospitalType/HospitalBlood.type"

export interface BloodStockGridProps {
  stock: BloodStockItem[]
  onChangeUnits: (group: BloodGroup, change: number) => void // +1 or -1
}

export interface BloodRequestFormProps {
  bloodBanks: BloodBankOption[] // CHANGED: real banks instead of partnerBloodBanks
  onSave: (values: BloodRequestFormValues) => void
  onCancel: () => void
}

export interface BloodRequestsTableProps {
  requests: HospitalBloodRequest[]
  onCancelRequest: (request: HospitalBloodRequest) => void
  // CHANGED: onMarkReceived removed - bank's "Deliver" closes the request and adds to stock
}

// CHANGED: hospitalBloodRequest slice state
export interface HospitalBloodRequestState {
  requests: HospitalBloodRequest[]
  bloodBanks: BloodBankOption[]
  isLoading: boolean
  isError: string | null
}

// CHANGED: hospitalPatientBloodRequest slice state
export interface HospitalPatientBloodRequestState {
  requests: HospitalPatientBloodRequest[]
  isLoading: boolean
  isError: string | null
}

// CHANGED: table of requests coming from patients
export interface PatientBloodRequestsTableProps {
  requests: HospitalPatientBloodRequest[]
  onAccept: (request: HospitalPatientBloodRequest) => void
  onReject: (request: HospitalPatientBloodRequest) => void
  onDispatch: (request: HospitalPatientBloodRequest) => void
  onDeliver: (request: HospitalPatientBloodRequest) => void
}
