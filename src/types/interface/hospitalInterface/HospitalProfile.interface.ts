import type { LucideIcon } from "lucide-react"
import type { HospitalProfileDetails, HospitalProfilePayload } from "../../type/hospitalType/HospitalProfile.type" // CHANGED

export interface HospitalListCardProps {
  title: string
  items: string[]
  icon: LucideIcon
}

export interface HospitalProfileViewProps {
  profile: HospitalProfileDetails
  onEdit: () => void
}

export interface HospitalProfileFormProps {
  profile: HospitalProfileDetails
  onSave: (payload: HospitalProfilePayload) => void // CHANGED: sends the API body
  onCancel: () => void
  onAddPhotos: (files: File[]) => void // CHANGED: uploads straight away
  onDeletePhoto: (photoId: string) => void // CHANGED: deletes straight away
}

