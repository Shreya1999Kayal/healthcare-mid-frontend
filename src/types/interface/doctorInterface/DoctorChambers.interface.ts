import type {
  ChamberCounts,
  ChamberFormValues,
  DoctorChamber,
  HospitalOption,
} from "../../type/doctorType/DoctorChambers.type"
import type { ChamberSchedule } from "../../type/doctorType/DoctorSchedule.type"

export interface AvailabilitySwitchProps {
  checked: boolean
  label: string
  onChange: () => void
}

// CHANGED: card gets the API chamber; mock "hospital" prop removed (address/phone are inside chamber now)
export interface ChamberCardProps {
  chamber: DoctorChamber
  schedule: ChamberSchedule | null // CHANGED: API sends null when not set
  counts: ChamberCounts
  isSaving: boolean // CHANGED: disables buttons while an API call runs
  onToggle: () => void
  onEdit: () => void // CHANGED
  onDelete: () => void // CHANGED
}

// CHANGED: new form for add / edit
export interface ChamberFormProps {
  form: ChamberFormValues
  hospitalOptions: HospitalOption[]
  isEditing: boolean
  isSaving: boolean
  error: string | null
  onChange: (name: keyof ChamberFormValues, value: string | boolean) => void
  onSubmit: () => void
  onCancel: () => void
}
