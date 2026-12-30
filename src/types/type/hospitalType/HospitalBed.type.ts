export type BedCategory = "general" | "semi-private" | "private" | "icu" | "nicu" | "emergency"

export type WardFilter = "all" | BedCategory

// full = no bed free, low = only a few free
export type WardAvailability = "available" | "low" | "full"

export type HospitalWard = {
  id: string
  name: string
  category: BedCategory
  floor: string
  total: number
  occupied: number
  pricePerDay: number // ₹
  ventilators: number // mainly for ICU / NICU
  facilities: string[] // CHANGED
}

// Everything is text in the form
export type WardFormValues = {
  name: string
  category: string
  floor: string
  total: string
  occupied: string
  pricePerDay: string
  ventilators: string
  facilities: string[] // CHANGED
}

export type WardFieldName = Exclude<keyof WardFormValues, "facilities"> // CHANGED: facilities are checkboxes, not a text field

export type WardFormErrors = Partial<Record<WardFieldName, string>>

export type WardField = {
  name: WardFieldName
  label: string
  required?: boolean
  type?: "text" | "number"
  options?: { value: string; label: string }[] // shows a select
  placeholder?: string
}

// CHANGED: body sent to the backend (numbers, not text)
export type WardPayload = Omit<HospitalWard, "id">

// CHANGED: thunk inputs (same idea as Department)
export type WardSaveRequest = {
  id?: string // empty = add, filled = edit
  values: WardFormValues
}

export type WardOccupiedRequest = {
  id: string
  change: number // 1 = admit, -1 = discharge
}
