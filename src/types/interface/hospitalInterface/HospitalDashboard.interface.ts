import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import type { HospitalNotification } from "../../type/hospitalType/HospitalDashboard.type" // CHANGED: mock types no longer needed here
import type { HospitalWard } from "../../type/hospitalType/HospitalBed.type" // CHANGED
import type { AmbulanceVehicle } from "../../type/hospitalType/HospitalAmbulance.type" // CHANGED
import type { HospitalApiAppointment } from "../../type/hospitalType/HospitalAppointment.type" // CHANGED
import type { HospitalAccount, VerificationDocuments, VerificationFormValues } from "../../type/hospitalType/HospitalVerification.type" // CHANGED

export interface HospitalOutletContext {
  hospital: HospitalAccount // current hospital (from :id) with the live verification
  // CHANGED: notifications, onMarkRead, onMarkAllRead removed (Redux now)
  // CHANGED: details + PDFs are sent; true = saved
  onSubmitVerification: (details: VerificationFormValues, documents: VerificationDocuments) => Promise<boolean>
}

export interface HospitalAvatarProps {
  name: string
  className?: string
}

export interface HospitalSidebarProps {
  hospital: HospitalAccount
  unread: number // CHANGED: badge on the Notifications link
}

export interface HospitalTopbarProps {
  hospital: HospitalAccount
  unread: number
}

export interface HospitalNavItemProps {
  label: string
  to: string
  icon: LucideIcon
  locked: boolean
  compact?: boolean
  badge?: number // CHANGED: unread count (only for Notifications)
}

export interface HospitalSummaryCardProps {
  label: string
  value: string | number
  hint: string
  icon: LucideIcon
}

export interface HospitalFormFieldProps {
  label: string
  required?: boolean
  className?: string
  children: ReactNode
}



export interface BedAvailabilityProps {
  beds: HospitalWard[] // CHANGED: real wards from the API
}

export interface AmbulanceStatusListProps {
  ambulances: AmbulanceVehicle[] // CHANGED: real ambulances from the API
}

export interface TodayHospitalAppointmentsProps {
  appointments: HospitalApiAppointment[] // CHANGED: real bookings from the API
}

export interface HospitalRecentNotificationsProps {
  notifications: HospitalNotification[]
  hospitalId: string
}