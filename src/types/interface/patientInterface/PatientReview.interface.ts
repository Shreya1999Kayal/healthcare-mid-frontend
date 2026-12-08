import type {
  PatientApiReview,
  PatientReviewAppointment,
  PatientReviewFormErrors,
  PatientReviewFormField,
  PatientReviewFormValues,
  PatientReviewTab,
  PatientReviewApiTarget, // CHANGED
} from "../../type/patientType/PatientCare.type"

// CHANGED: new file, Reviews state (everything in Redux, no useState)
export interface PatientReviewState {
  reviews: PatientApiReview[] // My Reviews tab
  appointments: PatientReviewAppointment[] // Write a Review tab
  isLoading: boolean
  isSaving: boolean
  deletingId: string // review being deleted ("" = none)
  error: string | null
  message: string // success text
  tab: PatientReviewTab
  form: PatientReviewFormValues // form.appointmentId "" = form closed
  formErrors: PatientReviewFormErrors
  target: PatientReviewApiTarget // CHANGED: Doctor / Hospital pill in Write a Review
}

export interface PatientReviewFormProps {
  appointment: PatientReviewAppointment
  values: PatientReviewFormValues
  errors: PatientReviewFormErrors
  isSaving: boolean
  onChange: (field: PatientReviewFormField) => void
  onSubmit: () => void
  onCancel: () => void
}

export interface PatientReviewAppointmentCardProps {
  appointment: PatientReviewAppointment
  onWrite: (appointmentId: string, targetType: PatientReviewApiTarget) => void // CHANGED
}

export interface PatientReviewCardProps {
  review: PatientApiReview
  isDeleting: boolean
  onDelete: (id: string) => void
}
