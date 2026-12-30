// CHANGED: new file, Find Hospitals types (same names the backend sends)

// One card on the list
export type ApiPatientHospitalCard = {
  id: string
  name: string
  hospitalType: string
  ownership: string
  city: string
  address: string
  totalBeds: number
  departments: string[]
  branchCount: number
  emergency: boolean
  freeBeds: number
}

export type ApiPatientHospitalDepartment = {
  id: string
  name: string
  head: string
  floor: string
  phone: string
  opdTimings: string
  services: string[]
}

export type ApiPatientHospitalBranch = {
  id: string
  name: string
  city: string
  address: string
  pincode: string
  phone: string
  emergency: boolean
  isMain: boolean
  lat: number | null // CHANGED: map pin, null = not set
  lng: number | null // CHANGED
}

export type ApiPatientHospitalBed = {
  category: string
  total: number
  free: number
  priceFrom: number // CHANGED: cheapest ward per day
  ventilators: number // CHANGED
}

// CHANGED: new
export type ApiPatientHospitalPhoto = {
  id: string
  url: string
}

// CHANGED: new, one admin-approved review
export type ApiPatientHospitalReview = {
  id: string
  patientName: string
  rating: number
  comment: string
  createdAt: string
}

export type ApiPatientHospitalDoctor = {
  id: string // Doctor _id -> Find Doctors details page
  name: string
  photo: string
  specialisation: string
  qualification: string
  experience: number
  inPersonFee: number
}

// CHANGED: new, one ward with full details
export type ApiPatientHospitalWard = {
  id: string
  name: string
  category: string
  floor: string
  total: number
  occupied: number
  free: number
  pricePerDay: number
  ventilators: number
  facilities: string[] // CHANGED
}

// Details page
export type ApiPatientHospitalDetails = ApiPatientHospitalCard & {
  establishedYear: number
  pincode: string
  email: string
  phone: string
  emergencyPhone: string
  departmentList: ApiPatientHospitalDepartment[]
  branches: ApiPatientHospitalBranch[]
  beds: ApiPatientHospitalBed[]
  wards: ApiPatientHospitalWard[] // CHANGED
  doctors: ApiPatientHospitalDoctor[]

  // CHANGED: hospital Profile details + reviews
  tagline: string
  about: string
  website: string
  openingHours: string
  specialities: string[]
  facilities: string[]
  insurance: string[]
  accreditations: string[]
  photos: ApiPatientHospitalPhoto[]
  averageRating: number
  totalReviews: number
  reviews: ApiPatientHospitalReview[]
}

// GET /patient/hospitals data
export type ApiPatientHospitalList = {
  hospitals: ApiPatientHospitalCard[]
  total: number
  page: number
  totalPages: number
}

export type PatientHospitalFilterOptions = {
  cities: string[]
  departments: string[]
}

// Sent as query params ("" = not used)
export type PatientHospitalFilters = {
  search: string
  city: string
  department: string
  emergency: "" | "true"
  bedsAvailable: "" | "true"
  page: number
}

// One dropdown / checkbox changed
export type PatientHospitalFilterPayload = {
  name: "city" | "department" | "emergency" | "bedsAvailable"
  value: string
}

export type PatientHospitalTab = "overview" | "departments" | "branches" | "beds" | "doctors" | "reviews" // CHANGED: reviews
