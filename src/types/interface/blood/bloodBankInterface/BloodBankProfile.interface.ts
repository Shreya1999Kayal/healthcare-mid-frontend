import type { BloodBankProfile, BloodBankProfileDetails } from "../../../type/blood/bloodBankType/BloodBankProfile.type"

export interface BloodBankProfileViewProps {
  profile: BloodBankProfile // CHANGED: has photoUrl
  isLoading: boolean // CHANGED: disables the photo buttons while uploading
  onEdit: () => void
  onPickPhoto: (file: File) => void // CHANGED
  onDeletePhoto: () => void // CHANGED
}

export interface BloodBankProfileFormProps {
  profile: BloodBankProfileDetails
  onSave: (profile: BloodBankProfileDetails) => void
  onCancel: () => void
}
