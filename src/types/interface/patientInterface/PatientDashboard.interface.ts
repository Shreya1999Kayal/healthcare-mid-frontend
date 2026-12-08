import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import type {
  PatientAccount,
  PatientDashboardStats, // CHANGED
  PatientStatusStyle,
} from "../../type/patientType/PatientDashboard.type" //  PatientNotification removed
import type {
  PatientAppointment,
  PatientBloodRequest,
  PatientBloodRequestValues,
  PatientPrescription,
  PatientReviewOption,
  PatientReviewValues,
} from "../../type/patientType/PatientCare.type" // PatientBookingValues removed

export interface PatientOutletContext {
  patient: PatientAccount // current patient (from :id) with the live profile
  //appointments + onBook/onReschedule/onCancel removed (My Appointments uses Redux now)
  bloodRequests: PatientBloodRequest[]
  // CHANGED: notifications, onMarkRead, onMarkAllRead removed (Notifications uses Redux now)
  onRequestBlood: (values: PatientBloodRequestValues) => void
  onCancelBloodRequest: (requestId: string) => void
}

export interface PatientSidebarProps {
  patient: PatientAccount
}

export interface PatientTopbarProps {
  patient: PatientAccount
  unread: number
}

export interface PatientNavItemProps {
  label: string
  to: string
  icon: LucideIcon
  compact?: boolean
}

export interface PatientAvatarProps {
  name: string
  className?: string
}

export interface PatientSummaryCardProps {
  label: string
  value: string | number
  hint: string
  icon: LucideIcon
}

export interface PatientStatusBadgeProps {
  style: PatientStatusStyle
}

export interface PatientFormFieldProps {
  label: string
  required?: boolean
  error?: string
  className?: string
  children: ReactNode
}

// CHANGED: reschedule only, form values live in Redux
export interface PatientBookingFormProps {
  appointment: PatientAppointment
  onSave: () => void
  onCancel: () => void
}

// CHANGED: new, cancel dialog
export interface PatientCancelDialogProps {
  appointment: PatientAppointment
  onConfirm: () => void
  onClose: () => void
}

export interface PatientBloodRequestFormProps {
  onSave: (values: PatientBloodRequestValues) => void
  onCancel: () => void
}

export interface PatientReviewFormProps {
  options: PatientReviewOption[]
  onSave: (values: PatientReviewValues) => void
  onCancel: () => void
}

export interface PatientPrescriptionModalProps {
  prescription: PatientPrescription
  onClose: () => void
}

// CHANGED: new, Dashboard state (everything in Redux, no useState)
export interface PatientDashboardState {
  stats: PatientDashboardStats
  nextAppointment: PatientAppointment | null
  recentAppointments: PatientAppointment[]
  isLoading: boolean
  error: string | null
}
