import type { HospitalAppointmentStatus } from "../../type/hospitalType/HospitalDashboard.type"
import type {
  AppointmentDayTab, // CHANGED
  BookingFormValues,
  HospitalApiAppointment, // CHANGED
  HospitalBooking,
} from "../../type/hospitalType/HospitalAppointment.type"

export interface BookingsTableProps {
  bookings: HospitalBooking[]
  onStatusChange: (bookingId: string, status: HospitalAppointmentStatus) => void
}

export interface BookingFormProps {
  bookings: HospitalBooking[] // used to stop double booking of a slot
  onSave: (values: BookingFormValues) => void
  onCancel: () => void
}

// CHANGED: Redux state for hospital Appointments (no useState)
export interface HospitalAppointmentState {
  isLoading: boolean
  isError: string | null
  appointments: HospitalApiAppointment[]
  tab: AppointmentDayTab
  search: string
  doctorFilter: string // ALL_OPTION or doctor id
  statusFilter: string // ALL_OPTION or status
}

// CHANGED: read-only table
export interface HospitalAppointmentsTableProps {
  appointments: HospitalApiAppointment[]
}
