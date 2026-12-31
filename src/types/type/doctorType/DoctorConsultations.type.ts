// CHANGED: shapes the consultations API sends (no more mock shape)

// subset of AppointmentStatus, so StatusBadge still works
export type ConsultationStatus = "confirmed" | "checked-in" | "in-consultation"

export type ConsultationItem = {
  id: string // appointment id
  patientId: string
  patientName: string
  reason: string
  date: string
  time: string
  chamberId: string
  chamberName: string
  status: ConsultationStatus
}

export type ConsultationPatient = {
  id: string
  name: string
  email: string
  phone: string
  age: number | null
  gender: string
  bloodGroup: string
  photo: string // CHANGED: "" = no photo uploaded
}

export type ConsultationVisit = {
  id: string
  date: string
  reason: string
  symptoms: string
  diagnosis: string
}

export type ConsultationDetail = {
  appointment: ConsultationItem
  patient: ConsultationPatient
  pastVisits: ConsultationVisit[]
}

export type PastConsultation = {
  id: string
  date: string
  patientName: string
  chamberId: string
  chamberName: string
  symptoms: string
  diagnosis: string
  testsAdvised: string[]
  followUpDate: string // yyyy-mm-dd, empty = no follow-up
}

export type ConsultationFormValues = {
  symptoms: string
  observations: string
  notes: string
  diagnosis: string
  testsAdvised: string // comma separated in the form
  followUpDate: string // yyyy-mm-dd, empty = no follow-up
}

// what the API gets (testsAdvised already split)
export type ConsultationPayload = Omit<ConsultationFormValues, "testsAdvised"> & { testsAdvised: string[] }