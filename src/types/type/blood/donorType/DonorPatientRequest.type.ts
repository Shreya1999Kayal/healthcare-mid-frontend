export type DonorPatientRequestStatus =
  | "pending"
  | "accepted"
  | "dispatched"
  | "delivered"
  | "donated"
  | "rejected"
  | "cancelled"
  | "autoCancelled"
  | "expired"

export type DonorPatientRequest = {
  id: string // PatientBloodTarget id; used for provider actions
  requestId: string
  patient: string
  patientPhone: string // backend only returns this after acceptance
  hospitalName: string
  hospitalCity: string
  group: string
  component: string
  units: number
  urgency: string
  requiredBy: string
  requestedOn: string
  note: string
  status: DonorPatientRequestStatus
  rejectReason: string
  expiresAt: string | null
}
