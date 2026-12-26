import type { AppointmentDay } from "./DoctorDashboard.type"

// Same values the patient booking API stores
export type DoctorApiStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no-show" // CHANGED
export type DoctorPaymentStatus = "unpaid" | "paid" | "refunded"
export type AppointmentStatusFilter = DoctorApiStatus | "all"
export type ActionTone = "primary" | "danger" | "neutral"

export type DoctorApiAppointment = {
  id: string
  date: string
  time: string
  reason: string
  fee: number
  paymentStatus: DoctorPaymentStatus
  status: DoctorApiStatus
  cancelReason: string
  cancelledBy: string
  chamber: { id: string; name: string; address: string; room: string } | null
  doctor: { id: string; name: string; specialisation: string; photo: string } | null
  patient: { id: string; name: string; email: string } | null
  createdAt: string
}

export type DoctorAppointmentStatusPayload = {
  status: "confirmed" | "completed" | "cancelled" | "no-show" // CHANGED
  cancelReason?: string
}

export type AppointmentAction = {
  label: string
  next: DoctorAppointmentStatusPayload["status"]
  tone: ActionTone
}

export type DoctorTabOption<T extends string> = {
  id: T
  label: string
  count?: number
}

export type AppointmentTab = DoctorTabOption<AppointmentDay>