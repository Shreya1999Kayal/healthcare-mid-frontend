import type { InventoryRow } from "../../../type/blood/bloodBankType/BloodBankInventory.type"
import type { BloodBankRequest } from "../../../type/blood/bloodBankType/BloodBankRequest.type"
import type { BloodBankPatientRequest } from "../../../type/blood/bloodBankType/BloodBankRequest.type" // CHANGED

export interface BloodRequestsTableProps {
  requests: BloodBankRequest[]
  rows: InventoryRow[]
  onAccept: (request: BloodBankRequest) => void
  onReject: (request: BloodBankRequest) => void
  onDeliver: (request: BloodBankRequest) => void
}

export interface RejectRequestModalProps {
  request: BloodBankRequest
  onConfirm: (reason: string) => void
  onClose: () => void
}

export interface LatestRequestsProps {
  requests: BloodBankRequest[]
  patientRequests: BloodBankPatientRequest[] // CHANGED: patient requests too
  bankId: string
}

// CHANGED: bloodRequest slice state
export interface BloodRequestState {
  requests: BloodBankRequest[]
  isLoading: boolean
  isError: string | null
}

// CHANGED: bloodBankPatientRequest slice state
export interface BloodBankPatientRequestState {
  requests: BloodBankPatientRequest[]
  isLoading: boolean
  isError: string | null
}

// CHANGED
export interface BloodBankPatientRequestsTableProps {
  requests: BloodBankPatientRequest[]
  onAccept: (request: BloodBankPatientRequest) => void
  onReject: (request: BloodBankPatientRequest) => void
  onDispatch: (request: BloodBankPatientRequest) => void
  onDeliver: (request: BloodBankPatientRequest) => void
}

// CHANGED
export interface BloodBankPatientRejectModalProps {
  request: BloodBankPatientRequest
  onConfirm: (reason: string) => void
  onClose: () => void
}
