import type {
  PatientBookingStep,
  PatientPaymentOrder,
  PatientPaymentStatus,
  PatientPaymentHistoryItem, // CHANGED
  PatientPaymentTab, // CHANGED
} from "../../type/patientType/PatientPayment.type"
import type { ApiPatientDoctorChamber, ApiPatientDoctorDetails } from "../../type/patientType/PatientDoctor.type"
import type { PatientAccount } from "../../type/patientType/PatientDashboard.type"

// CHANGED: new file, booking + payment state (no useState)
export interface PatientPaymentState {
  bookingStep: PatientBookingStep
  selectedTime: string // "9:30 AM"
  reason: string
  order: PatientPaymentOrder | null
  loading: boolean
  status: PatientPaymentStatus
  error: string
}

export interface PatientPayConfirmProps {
  doctorId: string
  doctor: ApiPatientDoctorDetails
  chamber: ApiPatientDoctorChamber
  date: string
  patient: PatientAccount
}

// CHANGED: Payments history state (everything in Redux, no useState)
export interface PatientPaymentHistoryState {
  payments: PatientPaymentHistoryItem[]
  isLoading: boolean
  error: string | null
  tab: PatientPaymentTab
  receipt: PatientPaymentHistoryItem | null // modal open when not null
  receiptLoadingId: string // which card shows "Loading..."
}

export interface PatientPaymentCardProps {
  payment: PatientPaymentHistoryItem
  receiptLoading: boolean
  onViewReceipt: (id: string) => void
}

export interface PatientReceiptModalProps {
  receipt: PatientPaymentHistoryItem
  onClose: () => void
}
