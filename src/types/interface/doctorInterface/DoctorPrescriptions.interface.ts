import type { UseFormRegister } from "react-hook-form"
import type {
  DoctorPrescription,
  PendingVisit,
  PrescriptionFormValues,
} from "../../type/doctorType/DoctorPrescriptions.type"

// CHANGED: props use API data (no mock patients / chambers / appointments)
export interface PrescriptionsTableProps {
  prescriptions: DoctorPrescription[]
  onView: (prescriptionId: string) => void
  onEdit: (prescriptionId: string) => void // CHANGED
}

export interface MedicineRowProps {
  index: number
  canRemove: boolean
  register: UseFormRegister<PrescriptionFormValues>
  onRemove: (index: number) => void
}

export interface PrescriptionFormProps {
  visits: PendingVisit[]
  initialAppointmentId: string
  prescription?: DoctorPrescription // CHANGED: sent only when editing
  isSaving: boolean
  onSave: (values: PrescriptionFormValues) => void
  onCancel: () => void
}

export interface PrescriptionViewProps {
  prescription: DoctorPrescription
  onClose: () => void
}

// CHANGED: redux state (page uses no useState)
export interface DoctorPrescriptionState {
  prescriptions: DoctorPrescription[]
  pendingVisits: PendingVisit[]
  isLoading: boolean
  isSaving: boolean
  error: string | null
  query: string
  viewId: string | null
  showForm: boolean
  editingId: string | null // CHANGED: prescription being edited
}