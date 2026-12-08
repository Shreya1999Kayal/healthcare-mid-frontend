import type {
  PatientAppointment,
  PatientAppointmentTab,
  PatientRescheduleValues,
} from "../../type/patientType/PatientCare.type"

// CHANGED: new file, My Appointments state (everything in Redux, no useState)
export interface PatientAppointmentState {
  appointments: PatientAppointment[]
  isLoading: boolean
  isActionLoading: boolean // cancel / reschedule running
  error: string | null
  message: string // green success text
  tab: PatientAppointmentTab

  // reschedule form ("" = closed)
  rescheduleId: string
  rescheduleForm: PatientRescheduleValues
  rescheduleError: string

  // cancel dialog ("" = closed)
  cancelId: string
  cancelReason: string
}
