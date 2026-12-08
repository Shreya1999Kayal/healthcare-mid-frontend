// CHANGED: same values as STAFF_STATUS / STAFF_SHIFTS / STAFF_PERMISSIONS in the backend
export type StaffStatus = "active" | "inactive"

export type StaffShift = "morning" | "evening" | "night"

export type StaffPermission = "departments" | "beds" | "ambulances" | "emergency" | "blood-stock" | "branches"

// CHANGED: status filter on the page (replaces the role filter)
export type StaffFilter = "all" | StaffStatus

export type HospitalStaff = {
  id: string
  name: string
  email: string
  phone: string
  designation: string // CHANGED: free text, e.g. Nurse (replaces role)
  department: string // CHANGED: optional
  shift: StaffShift // CHANGED
  permissions: StaffPermission[] // sections this person is given (only saved for now)
  status: StaffStatus
}

export type StaffFormValues = {
  name: string
  email: string
  phone: string
  designation: string
  department: string
  shift: string
  status: string
  permissions: StaffPermission[] // from the checkboxes
}

// Text fields and selects (permissions are checkboxes)
export type StaffFieldName = Exclude<keyof StaffFormValues, "permissions">

export type StaffFormErrors = Partial<Record<StaffFieldName, string>>

export type StaffPermissionOption = {
  value: StaffPermission
  label: string
}

// CHANGED: body sent to the backend
export type StaffPayload = Omit<HospitalStaff, "id">

// CHANGED: thunk input (same idea as Department)
export type StaffSaveRequest = {
  id?: string // empty = add, filled = edit
  values: StaffFormValues
}
