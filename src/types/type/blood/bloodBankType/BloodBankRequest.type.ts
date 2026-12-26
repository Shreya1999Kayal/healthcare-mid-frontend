import type { BloodGroup } from "../../public/Blood.type"

// requested = sent by the hospital, not accepted yet
// CHANGED: + cancelled (hospital can cancel before delivery)
export type BloodBankRequestStatus = "requested" | "accepted" | "rejected" | "delivered" | "cancelled"

export type BloodBankRequestFilter = BloodBankRequestStatus | "all"

export type RequestUrgency = "normal" | "urgent" | "emergency"

export type BloodComponent = "whole-blood" | "prbc" | "platelets" | "plasma" // CHANGED

export type BloodBankRequest = {
  id: string // CHANGED: Mongo _id
  hospitalName: string // CHANGED: comes from the API (was hospitalId from the mock hospitalsList)
  patient: string
  group: BloodGroup
  component: BloodComponent // CHANGED
  units: number
  urgency: RequestUrgency
  requiredBy: string // yyyy-mm-dd
  requestedOn: string // yyyy-mm-dd
  note: string
  status: BloodBankRequestStatus
  rejectReason: string // filled when rejected
}

// CHANGED: patient -> blood bank request (same shape as backend toProviderData)
export type BloodBankPatientRequestStatus =
  | "pending"
  | "accepted"
  | "dispatched"
  | "delivered"
  | "rejected"
  | "cancelled"
  | "autoCancelled"
  | "expired"

// CHANGED: "closed" = cancelled + autoCancelled + expired
export type BloodBankPatientRequestFilter = "all" | "pending" | "accepted" | "dispatched" | "delivered" | "rejected" | "closed"

export type BloodBankPatientRequest = {
  id: string
  requestId: string
  patient: string
  patientPhone: string // only after accept
  group: BloodGroup
  component: BloodComponent
  units: number
  urgency: RequestUrgency
  requiredBy: string
  requestedOn: string
  note: string
  prescriptionUrl: string
  testReportUrl: string
  status: BloodBankPatientRequestStatus
  rejectReason: string
  expiresAt: string | null
}

// CHANGED: which list the page shows
export type BloodBankRequestSource = "hospitals" | "patients" | "camps" // CHANGED: + camps (camp handovers)

// CHANGED: one row in the dashboard "New requests" list (hospital or patient)
export type LatestRequestRow = {
  id: string
  source: "hospital" | "patient"
  name: string // hospital name or patient name
  group: BloodGroup
  units: number
  urgency: RequestUrgency
  requestedOn: string // yyyy-mm-dd, used for sorting
}
