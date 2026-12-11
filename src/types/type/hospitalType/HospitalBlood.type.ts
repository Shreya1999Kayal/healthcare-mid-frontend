export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-"

export type BloodComponent = "whole-blood" | "prbc" | "platelets" | "plasma"

export type RequestUrgency = "normal" | "urgent" | "emergency"

// CHANGED: same names as the backend ("pending" -> "requested", "dispatched" removed)
export type BloodRequestStatus = "requested" | "accepted" | "delivered" | "rejected" | "cancelled"

// active = still waiting for blood, closed = finished one way or another
export type BloodRequestFilter = "active" | "closed" | "all"

export type StockLevel = "ok" | "low" | "out"

export type BloodStockItem = {
  group: BloodGroup
  units: number
}

// CHANGED: + button = increase, - button = decrease
export type BloodStockAction = "increase" | "decrease"

// CHANGED: body for PATCH /hospital/blood-stock
export type BloodStockChangeRequest = {
  bloodGroup: BloodGroup
  action: BloodStockAction
}

export type HospitalBloodRequest = {
  id: string
  patient: string
  group: BloodGroup
  component: BloodComponent
  units: number
  urgency: RequestUrgency
  bloodBankId: string // CHANGED
  bloodBank: string // bank name from the API
  requiredBy: string // yyyy-mm-dd
  requestedOn: string // yyyy-mm-dd
  note: string
  status: BloodRequestStatus
  rejectReason: string // CHANGED: shown when rejected
}

// CHANGED: dropdown option from GET /hospital/blood-requests/banks
export type BloodBankOption = {
  id: string
  name: string
  city: string
}

// CHANGED: body for POST /hospital/blood-requests
export type BloodRequestBody = {
  bloodBankId: string
  patient: string
  group: BloodGroup
  component: BloodComponent
  units: number
  urgency: RequestUrgency
  requiredBy: string
  note: string
}

// Everything is text in the form
export type BloodRequestFormValues = {
  patient: string
  group: string
  component: string
  units: string
  urgency: string
  bloodBank: string
  requiredBy: string
  note: string
}

export type BloodRequestFieldName = keyof BloodRequestFormValues

export type BloodRequestFormErrors = Partial<Record<BloodRequestFieldName, string>>

// CHANGED: one patient request sent to this hospital (same shape as backend toProviderData)
export type PatientRequestStatus =
  | "pending"
  | "accepted"
  | "dispatched"
  | "delivered"
  | "rejected"
  | "cancelled"
  | "autoCancelled"
  | "expired"

export type HospitalPatientBloodRequest = {
  id: string
  requestId: string
  patient: string
  patientPhone: string // only after accept
  hospitalName: string
  group: BloodGroup
  component: HospitalBloodRequest["component"]
  units: number
  urgency: HospitalBloodRequest["urgency"]
  requiredBy: string
  requestedOn: string
  note: string
  prescriptionUrl: string
  testReportUrl: string
  status: PatientRequestStatus
  rejectReason: string
  expiresAt: string | null
}
