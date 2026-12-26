import type { LucideIcon } from "lucide-react"

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "reschedule-requested"
  | "rescheduled"
  | "checked-in"
  | "in-consultation"
  | "completed"
  | "cancelled"
  | "rejected"
  | "no-show"

export type AppointmentDay = "today" | "upcoming" | "past"
export type ConsultationMode = "In-person" | "Online"
export type DoctorNotificationType = "appointment" | "cancellation" | "reschedule" | "review" | "system" // CHANGED: + review



export type DoctorSelf = {
  name: string
  speciality: string
  image: string
  registrationNo: string
  rating: number
  reviewsCount: number
}

export type DashboardChamber = {
  id: string
  hospital: string
  patients: number // total patients seen at this chamber
}

export type DoctorAppointment = {
  id: string
  patientId: string // must match an id in doctorPatients
  patient: string
  age: number
  gender: "M" | "F"
  chamberId: string // must match an id in doctorChambers
  day: AppointmentDay
  date: string
  time: string
  mode: ConsultationMode
  status: AppointmentStatus
  reason: string
}

export type WeeklyPoint = {
  day: string
  appointments: number
}
export type DoctorNotification = {
  id: string
  type: DoctorNotificationType
  message: string
  link: string // section that opens when clicked, e.g. "appointments"
  isRead: boolean
  createdAt: string
}

export type DoctorNavLink = {
  label: string
  section: string // URL part: /doctorDashboard/<section>/:id
  icon: LucideIcon
}

export type StatusStyle = {
  label: string
  className: string
}

// CHANGED: one row of today's list from the API
export type DashboardAppointment = {
  id: string
  patient: string
  time: string
  reason: string
  chamberId: string
  chamberName: string
  status: AppointmentStatus
}

// CHANGED
export type DoctorDashboardStats = {
  today: number
  waiting: number
  totalPatients: number
  rating: number
  reviewsCount: number
}

// CHANGED: what GET /doctor/dashboard sends in data
export type DoctorDashboardData = {
  stats: DoctorDashboardStats
  todayAppointments: DashboardAppointment[]
  nextAppointment: DashboardAppointment | null
  patientsByChamber: DashboardChamber[]
  weekly: WeeklyPoint[]
}
