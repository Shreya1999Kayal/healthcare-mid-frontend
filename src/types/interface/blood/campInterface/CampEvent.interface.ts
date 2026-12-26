import type { CampEvent, CampEventCounts, CampEventFormErrors, CampEventFormValues, CampEventView } from "../../../type/blood/campType/CampEvent.type"
import type { CampPartnerBank } from "../../../type/blood/campType/CampProfile.type"

// CHANGED: slice state (replaces every useState in the page, form and modals)
export interface CampEventState {
  camps: CampEvent[]
  counts: CampEventCounts
  today: string
  view: CampEventView
  formOpen: boolean
  editingId: string | null // null = new camp
  form: CampEventFormValues
  formErrors: CampEventFormErrors
  cancelTarget: CampEvent | null
  cancelReason: string
  modalError: string
  isLoading: boolean
  isError: string | null
}

export interface CampEventCardProps {
  camp: CampEvent
  onEdit: (camp: CampEvent) => void
  onCancel: (camp: CampEvent) => void
}

export interface CampEventFormProps {
  form: CampEventFormValues
  errors: CampEventFormErrors
  isEditing: boolean
  partnerBanks: CampPartnerBank[]
  isLoading: boolean
  onChange: (name: keyof CampEventFormValues, value: string) => void
  onSave: () => void
  onClose: () => void
}

export interface CampCancelModalProps {
  camp: CampEvent
  reason: string
  error: string
  isLoading: boolean
  onChange: (value: string) => void
  onSave: () => void
  onClose: () => void
}
