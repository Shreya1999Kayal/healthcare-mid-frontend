import type { LucideIcon } from "lucide-react"
import type { DoctorProfileDetails, ProfileFormValues } from "../../type/doctorType/DoctorProfile.type"

export interface ProfileListSectionProps {
  title: string
  items: string[]
  icon: LucideIcon
}

export interface ProfileViewProps {
  profile: DoctorProfileDetails
  onEdit: () => void
}

// CHANGED: form sends form values; photo has its own API
export interface ProfileFormProps {
  profile: DoctorProfileDetails
  isSaving: boolean
  isPhotoLoading: boolean
  onSave: (values: ProfileFormValues) => void
  onPhotoUpload: (file: File) => void
  onPhotoDelete: () => void
  onCancel: () => void
}