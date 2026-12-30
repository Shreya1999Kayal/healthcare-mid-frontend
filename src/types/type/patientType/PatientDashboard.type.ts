import type { LucideIcon } from "lucide-react"
import type { PatientAppointment } from "./PatientCare.type" // CHANGED: dashboard reuses the appointment shape

export type PatientNavLink = {
  label: string
  section: string // URL part: /patientDashboard/<section>/:id
  icon: LucideIcon
}

export type PatientStatusStyle = {
  label: string
  className: string
}

// Everything is text in the form
export type PatientProfileValues = {
  name: string
  email: string
  phone: string // exactly 10 digits
  age: string
  gender: string
  bloodGroup: string
  address: string
  emergencyName: string
  emergencyPhone: string // exactly 10 digits
}

export type PatientProfileErrors = Partial<Record<keyof PatientProfileValues, string>>

// A registered patient (placeholder until login is built); no admin approval needed
export type PatientAccount = {
  id: string
  profile: PatientProfileValues
}

// CHANGED: same values as backend NOTIFICATION_TYPES
// CHANGED: + "emergency" (ambulance / bed / I'm coming) and "blood" (blood request) - backend already sends these to the patient
export type PatientNotificationType =
  | "appointment"
  | "payment"
  | "prescription"
  | "followUp"
  | "review"
  | "emergency"
  | "blood"

// CHANGED: API shape (time / unread replaced by createdAt / isRead)
export type PatientNotification = {
  id: string
  type: PatientNotificationType
  message: string
  link: string // section that opens when clicked, e.g. "appointments"
  isRead: boolean
  createdAt: string
}

export type PatientNotificationFilter = "all" | "unread" | "read" // CHANGED: + "read"

export type PatientNotificationSettings = {
  appointments: boolean
  bloodRequests: boolean
  prescriptions: boolean
  reviews: boolean
  sms: boolean
}

export type PatientPasswordValues = {
  current: string
  next: string
  confirm: string
}

export type PatientPasswordErrors = Partial<Record<keyof PatientPasswordValues, string>>

// CHANGED: new, same shape as backend data.stats
export type PatientDashboardStats = {
  total: number
  upcoming: number // pending + confirmed, today onwards
  completed: number
  cancelled: number
}

// CHANGED: new, same shape as backend data
export type PatientDashboardData = {
  stats: PatientDashboardStats
  nextAppointment: PatientAppointment | null
  recentAppointments: PatientAppointment[]
}
