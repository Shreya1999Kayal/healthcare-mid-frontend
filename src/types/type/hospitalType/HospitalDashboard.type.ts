import type { LucideIcon } from "lucide-react"

export type HospitalNavLink = {
  label: string
  section: string // URL part: /hospitalDashboard/<section>/:id
  icon: LucideIcon
}

export type HospitalStatusStyle = {
  label: string
  className: string
}

export type HospitalBed = {
  id: string
  type: string // General, ICU, Private ...
  total: number
  occupied: number
}

export type AmbulanceStatus = "available" | "on-duty" | "maintenance"

export type HospitalAmbulance = {
  id: string
  vehicleNo: string
  driver: string
  type: string
  status: AmbulanceStatus
}

export type HospitalAppointmentStatus = "pending" | "confirmed" | "checked-in" | "completed" | "cancelled" | "no-show" // CHANGED

export type HospitalAppointment = {
  id: string
  patient: string
  doctor: string
  department: string
  time: string
  status: HospitalAppointmentStatus
}

// CHANGED: + review, payment (same values as backend NOTIFICATION_TYPES)
export type HospitalNotificationType = "appointment" | "emergency" | "blood" | "bed" | "system" | "review" | "payment"

// CHANGED: shape from the API (time -> createdAt, unread -> isRead)
export type HospitalNotification = {
  id: string
  type: HospitalNotificationType
  message: string
  link: string // section that opens when clicked, e.g. "appointments"
  isRead: boolean
  createdAt: string
}