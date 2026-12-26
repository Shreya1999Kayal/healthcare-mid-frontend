import type { HospitalAppointmentStatus } from "./HospitalDashboard.type"

export type AppointmentDayTab = "today" | "upcoming" | "past"

export type BookedVia = "online" | "walk-in"

export type HospitalBooking = {
  id: string
  patient: string
  phone: string
  age: number
  gender: string
  doctorId: string // must match an id in hospitalDoctors
  doctor: string
  department: string
  date: string // yyyy-mm-dd
  time: string // 24-hour "14:30"
  reason: string
  bookedVia: BookedVia
  status: HospitalAppointmentStatus
}

// One button in the Actions column
export type BookingAction = {
  label: string
  next: HospitalAppointmentStatus
}

// Everything is text in the form
export type BookingFormValues = {
  patient: string
  phone: string
  age: string
  gender: string
  doctorId: string
  date: string
  time: string
  reason: string
}

export type BookingFieldName = keyof BookingFormValues

export type BookingFormErrors = Partial<Record<BookingFieldName, string>>

// CHANGED: doctor shape for the Appointments mock list (moved here from HospitalDoctor.type, which now holds the API doctor)
export type AppointmentDoctor = {
  id: string
  name: string
  doctorCode: string
  speciality: string
  department: string
  qualification: string
  experience: number
  phone: string
  fee: number
  timings: string
  availability: "available" | "on-leave" | "off-duty"
}

// CHANGED: API booking (same shape as toAppointmentData in the backend)
export type HospitalApiStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no-show" // CHANGED

export type HospitalPaymentStatus = "unpaid" | "paid" | "refunded"

export type HospitalApiAppointment = {
  id: string
  date: string // yyyy-mm-dd
  time: string // "9:30 AM"
  reason: string
  fee: number
  paymentStatus: HospitalPaymentStatus
  status: HospitalApiStatus
  cancelReason: string
  cancelledBy: string
  chamber: { id: string; name: string; address: string; room: string } | null
  doctor: { id: string; name: string; specialisation: string; photo: string } | null
  patient: { id: string; name: string; email: string } | null
  createdAt: string
}
