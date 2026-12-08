import type { DoctorApiAppointment, DoctorApiStatus, DoctorTabOption } from "../../type/doctorType/DoctorAppointments.type"
import type { ReactNode } from "react"

export interface DoctorTabsProps<T extends string> {
  options: DoctorTabOption<T>[]
  value: T
  onChange: (value: T) => void
}

export interface DoctorEmptyStateProps {
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
}

export interface AppointmentsTableProps {
  appointments: DoctorApiAppointment[]
  updatingId: string | null
  onStatusChange: (appointmentId: string, status: DoctorApiStatus) => void
}

export interface DoctorAppointmentState {
  appointments: DoctorApiAppointment[]
  isLoading: boolean
  updatingId: string | null
  error: string | null
}

export interface DoctorFormFieldProps {
  label: string
  required?: boolean
  className?: string
  children: ReactNode
}