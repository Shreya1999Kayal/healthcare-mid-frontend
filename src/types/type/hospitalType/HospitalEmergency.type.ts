export type EmergencyPriority = "critical" | "serious" | "stable"

export type EmergencyCaseType = "accident" | "cardiac" | "stroke" | "burns" | "breathing" | "other"

export type ArrivalMode = "ambulance" | "walk-in" | "referral"

export type EmergencyStatus = "incoming" | "arrived" | "in-treatment" | "admitted" | "discharged" | "transferred"

// active = still in the ER, closed = left the ER
export type EmergencyFilter = "active" | "closed" | "all"

// CHANGED: one line of the case timeline
export type EmergencyTimelineItem = {
  status: EmergencyStatus
  note: string
  at: string // ISO date from the backend
}

export type EmergencyCase = {
  id: string
  patient: string // "Unknown" when the name is not known
  age?: number
  gender: string
  caseType: EmergencyCaseType
  priority: EmergencyPriority
  complaint: string
  arrivalMode: ArrivalMode
  ambulanceNo: string // only for ambulance cases
  ambulanceId: string // CHANGED: filled only for our own ambulance
  branchId: string // CHANGED
  branchName: string // CHANGED
  departmentId: string // CHANGED: "" until picked
  departmentName: string // CHANGED
  wardName: string // CHANGED: filled on Admit
  assignedDoctor: string // empty until a doctor is assigned
  transferTo: string // CHANGED: filled on Transfer
  status: EmergencyStatus
  reportedAt: string // CHANGED: ISO date from the backend (was "10:45 pm")
  timeline: EmergencyTimelineItem[] // CHANGED
}

// One button on the case card
export type EmergencyAction = {
  label: string
  next: EmergencyStatus
}

// Everything is text in the form
export type EmergencyCaseFormValues = {
  patient: string
  age: string
  gender: string
  caseType: string
  priority: string
  complaint: string
  arrivalMode: string
  ambulanceNo: string
  branchId: string // CHANGED
  departmentId: string // CHANGED
  ambulanceId: string // CHANGED: "" = outside ambulance
  pickup: string // CHANGED: needed for our ambulance
}

export type EmergencyFieldName = keyof EmergencyCaseFormValues

export type EmergencyFormErrors = Partial<Record<EmergencyFieldName, string>>

// CHANGED: body sent to the backend for Register
export type EmergencyCasePayload = {
  patient: string
  age: number | null
  gender: string
  caseType: string
  priority: string
  complaint: string
  branchId: string
  departmentId: string
  arrivalMode: string
  ambulanceId: string
  ambulanceNo: string
  pickup: string
}

// CHANGED: body for Edit (how the patient came can't change)
export type EmergencyEditPayload = Omit<EmergencyCasePayload, "arrivalMode" | "ambulanceId" | "ambulanceNo" | "pickup">

// CHANGED: thunk inputs (same idea as Ambulance)
export type EmergencySaveRequest = {
  id?: string // empty = register, filled = edit
  values: EmergencyCaseFormValues
}

export type EmergencyAssignRequest = {
  id: string
  departmentId: string
  assignedDoctor: string
}

export type EmergencyStatusBody = {
  status: EmergencyStatus
  wardId?: string // Admit
  departmentId?: string // Admit
  transferTo?: string // Transfer
}

export type EmergencyStatusRequest = {
  id: string
  body: EmergencyStatusBody
}

export type ErStatusRequest = {
  branchId: string
  accepting: boolean
}
