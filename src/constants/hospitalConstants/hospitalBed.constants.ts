import type { HospitalStatusStyle } from "../../types/type/hospitalType/HospitalDashboard.type"
import type {
  BedCategory,
  WardAvailability,
  WardField,
  WardFilter,
  WardFormValues,
} from "../../types/type/hospitalType/HospitalBed.type" // CHANGED: HospitalWard removed (mock is gone)

// A ward with this many free beds or fewer shows "Almost full"
export const LOW_BED_LIMIT = 2

export const bedCategoryLabels: Record<BedCategory, string> = {
  general: "General ward",
  "semi-private": "Semi-private",
  private: "Private room",
  icu: "ICU",
  nicu: "NICU",
  emergency: "Emergency",
}

export const bedCategoryOptions = (Object.keys(bedCategoryLabels) as BedCategory[]).map((value) => ({
  value,
  label: bedCategoryLabels[value],
}))

export const wardFilters: { value: WardFilter; label: string }[] = [{ value: "all", label: "All" }, ...bedCategoryOptions]

export const wardAvailabilityStyles: Record<WardAvailability, HospitalStatusStyle> = {
  available: { label: "Beds free", className: "bg-emerald-50 text-emerald-700" },
  low: { label: "Almost full", className: "bg-amber-50 text-amber-700" },
  full: { label: "Full", className: "bg-red-50 text-red-600" },
}

export const wardFields: WardField[] = [
  { name: "name", label: "Ward name", required: true, placeholder: "e.g. Ward A" },
  { name: "category", label: "Bed type", required: true, options: bedCategoryOptions },
  { name: "floor", label: "Floor / block", required: true, placeholder: "e.g. 2nd floor, Block A" },
  { name: "total", label: "Total beds", required: true, type: "number" },
  { name: "occupied", label: "Occupied beds", required: true, type: "number" },
  { name: "pricePerDay", label: "Price per day (₹)", required: true, type: "number" },
  { name: "ventilators", label: "Ventilators", type: "number", placeholder: "0 if none" },
]

// CHANGED: same list as WARD_FACILITIES in the backend
export const wardFacilities = [
  "AC",
  "Attached bathroom",
  "TV",
  "Wi-Fi",
  "Hot water",
  "Meals included",
  "Attendant bed",
  "Locker",
  "Nurse call bell",
  "Oxygen supply",
]

export const emptyWardForm: WardFormValues = {
  name: "", category: "", floor: "", total: "", occupied: "0", pricePerDay: "", ventilators: "0",
  facilities: [], // CHANGED
}

// CHANGED: mock hospitalWards removed, wards now come from the API
