import type { LucideIcon } from "lucide-react"
// CHANGED: import line
import type { AppointmentStatus, DashboardAppointment, DashboardChamber, DoctorDashboardData, DoctorNotification, WeeklyPoint } from "../../type/doctorType/DoctorDashboard.type"
import type { ApplicationDocuments, ApplicationFormValues, DoctorAccount } from "../../type/doctorType/DoctorApplication.type"

export interface DoctorOutletContext {
  doctor: DoctorAccount // CHANGED: logged in doctor with the application from the API
  chamberId: string
  // CHANGED: notifications, onMarkRead, onMarkAllRead removed (Redux doctorNotification slice now)
  onSubmitApplication: (details: ApplicationFormValues, documents: ApplicationDocuments) => Promise<boolean> // CHANGED: true when saved
}

export interface DoctorAvatarProps {
  name: string
  image: string
  className?: string
}

export interface DoctorSidebarProps {
  doctor: DoctorAccount
  unread: number // CHANGED: badge on the Notifications link
}

export interface DoctorTopbarProps {
  doctor: DoctorAccount
  chambers: DashboardChamber[]
  chamberId: string
  unread: number
  onChamberChange: (chamberId: string) => void
}

export interface DoctorNavItemProps {
  label: string
  to: string
  icon: LucideIcon
  locked: boolean
  compact?: boolean
  badge?: number // CHANGED: unread count (only for Notifications)
}

export interface SummaryCardProps {
  label: string
  value: string | number
  hint: string
  icon: LucideIcon
}

export interface StatusBadgeProps {
  status: AppointmentStatus
}

// CHANGED: replace TodayAppointmentsProps + NextAppointmentProps
export interface TodayAppointmentsProps {
  appointments: DashboardAppointment[] // chamber name comes from API, no chambers prop
}

export interface NextAppointmentProps {
  appointment: DashboardAppointment | null
}

// CHANGED: new
export interface DoctorDashboardState extends DoctorDashboardData {
  isLoading: boolean
  error: string | null
}

export interface PatientsByChamberProps {
  chambers: DashboardChamber[]
}

export interface WeeklyChartProps {
  data: WeeklyPoint[]
}

export interface RecentNotificationsProps {
  notifications: DoctorNotification[]
}

