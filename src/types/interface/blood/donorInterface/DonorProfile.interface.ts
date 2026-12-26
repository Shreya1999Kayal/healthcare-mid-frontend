import type { DonorProfile, DonorProfileDetails } from "../../../type/blood/donorType/DonorProfile.type"


export interface DonorProfileViewProps {
  profile: DonorProfile
  isLoading: boolean
  onEdit: () => void
  onPickPhoto: (file: File) => void
  onDeletePhoto: () => void
}

export interface DonorProfileFormProps {
  profile: DonorProfileDetails
  onSave: (profile: DonorProfileDetails) => void
  onCancel: () => void
}
