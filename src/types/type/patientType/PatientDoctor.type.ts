// CHANGED: new file, Find Doctors types (same names the backend sends)

// One card on the list
export type ApiPatientDoctorCard = {
  id: string
  name: string
  photo: string
  specialisation: string
  subSpeciality: string
  qualification: string
  experience: number
  languages: string[]
  inPersonFee: number
  onlineFee: number
  consultationType: string
  cities: string[]
  chamberCount: number
  averageRating: number
  totalReviews: number
  email: string // CHANGED: added, "" = doctor hides it
  phone: string // CHANGED: added, "" = doctor hides it
}

// CHANGED: new, one approved review
export type ApiPatientDoctorReview = {
  _id: string
  patientName: string
  rating: number
  comment: string
  createdAt: string
}

// CHANGED: new, timings of one chamber
export type PatientChamberTimingsData = {
  weekly: { days: string[]; start: string; end: string } | null
  specialDays: { id: string; date: string; start: string; end: string; note: string }[]
  leaves: { id: string; from: string; to: string }[]
}

export type ApiPatientDoctorChamber = {
  id: string
  chamberType: string // "hospital" | "clinic"
  name: string
  address: string
  city: string
  room: string
  fee: number
  available: boolean
  timings: PatientChamberTimingsData // CHANGED
}

// Details page
export type ApiPatientDoctorDetails = ApiPatientDoctorCard & {
  gender: string
  medicalCollege: string
  bio: string
  expertise: string[]
  awards: string[]
  certifications: string[]
  email: string // "" = doctor hides it
  phone: string // "" = doctor hides it
  acceptNewPatients: boolean
  chambers: ApiPatientDoctorChamber[]
}

// GET /patient/doctors data
export type ApiPatientDoctorList = {
  doctors: ApiPatientDoctorCard[]
  total: number
  page: number
  totalPages: number
}

export type PatientDoctorFilterOptions = {
  specialisations: string[]
  cities: string[]
  languages: string[]
}

// Sent as query params
export type PatientDoctorFilters = {
  search: string
  specialisation: string
  city: string
  language: string
  page: number
}

// One dropdown changed
export type PatientDoctorFilterPayload = {
  name: "specialisation" | "city" | "language"
  value: string
}

export type PatientDoctorSlot = {
  time: string // "9:30 AM"
  booked: boolean
}

// GET /patient/doctors/:doctorId/slots data (same as the doctor's slot preview)
export type PatientDoctorSlotPreview = {
  date: string
  status: "open" | "closed" | "leave" | "paused"
  label: string
  hours: string
  slots: PatientDoctorSlot[]
}

export type PatientDoctorSlotQuery = {
  doctorId: string
  chamberId: string
  date: string
}
