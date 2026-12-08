export type BranchStatus = "active" | "inactive"

export type BranchFilter = "all" | BranchStatus

export type HospitalBranch = {
  id: string
  name: string
  city: string
  address: string
  pincode: string
  phone: string
  manager: string
  beds: number
  emergency24x7: boolean
  erAccepting?: boolean // CHANGED: ER status per branch (optional so other branch code doesn't break)
  lat?: number | null // CHANGED: ER map pin
  lng?: number | null // CHANGED
  isMain: boolean // main branch can't be deleted or turned off
  status: BranchStatus
}

// Everything is text in the form, except the checkbox
export type BranchFormValues = {
  name: string
  city: string
  address: string
  pincode: string
  phone: string
  manager: string
  beds: string
  emergency24x7: boolean
  lat: number | null // CHANGED: picked on the map
  lng: number | null // CHANGED
}

// Text fields only (the checkbox and the map pin are handled on their own)
export type BranchFieldName = Exclude<keyof BranchFormValues, "emergency24x7" | "lat" | "lng"> // CHANGED: lat, lng

export type BranchFormErrors = Partial<Record<BranchFieldName, string>>

export type BranchField = {
  name: BranchFieldName
  label: string
  type?: "text" | "tel" | "number"
  placeholder?: string
  fullWidth?: boolean
}

// CHANGED: body sent to the backend (beds as a number, phone without spaces)
export type BranchPayload = Omit<HospitalBranch, "id" | "isMain" | "status">

// CHANGED: thunk inputs
export type BranchSaveRequest = {
  id?: string // empty = add, filled = edit
  values: BranchFormValues
}

export type BranchStatusRequest = {
  id: string
  status: BranchStatus
}
