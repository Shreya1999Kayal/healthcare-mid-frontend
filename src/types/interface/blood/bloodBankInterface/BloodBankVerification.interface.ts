import type { BloodBankProfile } from "../../../type/blood/bloodBankType/BloodBankProfile.type" // CHANGED
import type {
  BloodBankDocumentConfig,
  BloodBankDocumentKey,
  BloodBankDocuments,
  BloodBankFile,
  BloodBankVerification,
  BloodBankVerificationValues,
} from "../../../type/blood/bloodBankType/BloodBankVerification.type"

export interface BloodBankStatusBannerProps {
  verification: BloodBankVerification
}

export interface BloodBankVerificationFormProps {
  verification: BloodBankVerification
  onSubmit: (details: BloodBankVerificationValues, documents: BloodBankDocuments) => void
  onCancel?: () => void
}

export interface BloodBankFileFieldProps {
  config: BloodBankDocumentConfig
  file: BloodBankFile
  error?: string
  onPick: (key: BloodBankDocumentKey, file: File) => void
}

export interface BloodBankVerificationSummaryProps {
  verification: BloodBankVerification
  onEdit?: () => void
}

// CHANGED: Redux state for the blood bank / camp
export interface BloodBankState {
  verification: BloodBankVerification | null
  profile: BloodBankProfile | null // CHANGED: filled only from the API
  profileEditing: boolean // CHANGED: view / edit mode (Redux, no useState)
  isLoading: boolean
  isError: string | null
}
