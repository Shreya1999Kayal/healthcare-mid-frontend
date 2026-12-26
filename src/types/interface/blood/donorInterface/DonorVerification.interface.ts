import type { DonorDocumentConfig, DonorDocumentKey, DonorFile, DonorSelectedFiles, DonorVerification, DonorVerificationValues } from "../../../type/blood/donorType/DonorVerification.type"


export interface DonorStatusBannerProps {
  verification: DonorVerification
}

export interface DonorVerificationFormProps {
  verification: DonorVerification
  onSubmit: (details: DonorVerificationValues, files: DonorSelectedFiles) => void
  isSubmitting?: boolean
  onCancel?: () => void
}

export interface DonorFileFieldProps {
  config: DonorDocumentConfig
  file: DonorFile
  error?: string
  onPick: (key: DonorDocumentKey, file: File) => void
}

export interface DonorVerificationSummaryProps {
  verification: DonorVerification
  onEdit?: () => void
}
