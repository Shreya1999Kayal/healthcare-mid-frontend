import type { DoctorFollowUp, FollowUpFilter } from "../../type/doctorType/DoctorFollowUps.type"

// CHANGED: slice state (replaces useState in page + card)
export interface DoctorFollowUpState {
  followUps: DoctorFollowUp[]
  today: string
  filter: FollowUpFilter
  editingId: string // card showing the date picker
  newDate: string
  isLoading: boolean
  isSaving: boolean
  error: string | null
}

// CHANGED: card gets everything by props, no useState
export interface FollowUpCardProps {
  followUp: DoctorFollowUp
  today: string
  isEditing: boolean
  newDate: string
  isSaving: boolean
  onRemind: (followUpId: string) => void
  onStartEdit: (followUpId: string, dueDate: string) => void
  onDateChange: (date: string) => void
  onSaveDate: (followUpId: string) => void
  onCancelEdit: () => void
  onDone: (followUpId: string) => void
}
