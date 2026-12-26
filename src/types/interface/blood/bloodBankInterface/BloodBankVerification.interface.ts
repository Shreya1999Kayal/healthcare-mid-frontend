import type { BloodBankRole } from "../../../type/blood/bloodBankType/BloodBankDashboard.type" // CHANGED: role type for camp / bank labels
import type { BloodBankProfile } from "../../../type/blood/bloodBankType/BloodBankProfile.type" // CHANGED
import type {
  BloodBankDocumentConfig,
  BloodBankDocumentKey,
  BloodBankDocuments,
  BloodBankFile,
  BloodBankHospitalOption, // CHANGED
  BloodBankVerification,
  BloodBankVerificationValues,
} from "../../../type/blood/bloodBankType/BloodBankVerification.type"

export interface BloodBankStatusBannerProps {
  verification: BloodBankVerification
}

export interface BloodBankVerificationFormProps {
  verification: BloodBankVerification
  role: BloodBankRole // CHANGED: tells the form to show camp or blood bank labels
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
  role: BloodBankRole // CHANGED: same reason, for the read-only view
  onEdit?: () => void
}

// CHANGED: Redux state for the blood bank / camp
export interface BloodBankState {
  verification: BloodBankVerification | null
  profile: BloodBankProfile | null // CHANGED: filled only from the API
  profileEditing: boolean // CHANGED: view / edit mode (Redux, no useState)
  verificationEditing: boolean // CHANGED: Verification form open / closed (was useState in the page)
  verificationMessage: string // CHANGED: success message after submit (was useState in the page)
  hospitalOptions: BloodBankHospitalOption[] // CHANGED: real hospitals for the dropdown
  isLoading: boolean
  isError: string | null
}
