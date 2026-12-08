export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-"
export type PatientDetailTab = "visits" | "prescriptions" | "documents"
export type PatientDocumentKind = "Lab report" | "Scan" | "Report"

export type PatientVisit = {
  id: string
  date: string
  chamberId: string
  reason: string
  diagnosis: string
}

export type PatientPrescription = {
  id: string
  date: string
  medicines: string[]
}

export type PatientDocument = {
  id: string
  name: string
  kind: PatientDocumentKind
  date: string
}

// Lists are kept newest first
export type DoctorPatient = {
  id: string
  name: string
  age: number
  gender: "M" | "F"
  bloodGroup: BloodGroup
  phone: string
  visits: PatientVisit[]
  prescriptions: PatientPrescription[]
  documents: PatientDocument[]
}

// ================= CHANGED: real data from /doctor/patients =================
export type PatientChamber = {
  id: string
  name: string
}

export type DoctorPatientProfile = {
  id: string
  name: string
  email: string
  phone: string
  age: number | null // null = patient hasn't filled the profile yet
  gender: string // "Male" | "Female" | "Other" | ""
  bloodGroup: string
}

export type DoctorPatientRow = DoctorPatientProfile & {
  chambers: PatientChamber[]
  lastVisit: string // "2026-11-19" or ""
  nextVisit: string
  appointmentsCount: number
}

export type PatientVisitData = {
  id: string
  date: string
  time: string
  chamberName: string
  reason: string
  diagnosis: string
}

export type PatientPrescriptionData = {
  id: string
  visitDate: string
  diagnosis: string
  medicines: { name: string; dose: string; timing: string; days: number }[]
  followUpDate: string
}

export type PatientDocumentData = {
  id: string
  title: string
  recordType: string
  recordDate: string
  file: { fileName: string; url: string; fileType: string; isPdf: boolean }
}

export type DoctorPatientDetail = {
  patient: DoctorPatientProfile & { appointmentsCount: number; upcomingCount: number }
  visits: PatientVisitData[]
  prescriptions: PatientPrescriptionData[]
  documents: PatientDocumentData[]
  shareRecords: boolean
}