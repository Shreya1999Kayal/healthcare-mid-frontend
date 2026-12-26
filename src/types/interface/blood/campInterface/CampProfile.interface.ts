import type { CampPartnerBank, CampProfile, CampProfileDetails, CampProfileErrors } from "../../../type/blood/campType/CampProfile.type"

export interface CampProfileState {
  profile: CampProfile | null
  partnerBanks: CampPartnerBank[]
  profileEditing: boolean
  form: CampProfileDetails | null // CHANGED: form values live in Redux (no useState)
  formErrors: CampProfileErrors
  isLoading: boolean
  isError: string | null
}

export interface CampProfileViewProps {
  profile: CampProfile
  isLoading: boolean
  onEdit: () => void
  onPickPhoto: (file: File) => void
  onDeletePhoto: () => void
}

export interface CampProfileFormProps {
  form: CampProfileDetails
  errors: CampProfileErrors
  partnerBanks: CampPartnerBank[]
  isLoading: boolean
  onChange: (name: keyof CampProfileDetails, value: string) => void
  onSave: () => void
  onCancel: () => void
}

export interface CampPartnerBankCardProps {
  partnerBank: CampPartnerBank | null
}
