// CHANGED: same names as the backend Prescription model (no more mock shape)

export type PrescriptionMedicine = {
  name: string
  dose: string // "500 mg"
  timing: string // "After food, twice a day"
  days: number
}

export type DoctorPrescription = {
  id: string
  diagnosis: string
  medicines: PrescriptionMedicine[]
  advice: string
  followUpDate: string // yyyy-mm-dd or ""
  visitDate: string
  visitTime: string
  appointmentId: string | null
  chamber: { id: string; name: string; address: string; room: string } | null
  doctor: { id: string; name: string; specialisation: string; qualification: string; registrationNo: string } | null
  patient: { id: string; name: string; email: string } | null
  createdAt: string
}

// completed visit with no prescription yet (form dropdown)
export type PendingVisit = {
  id: string // appointment id
  date: string
  time: string
  patientName: string
  chamberName: string
  diagnosis: string // from consultation notes
  followUpDate: string
}

// what POST /doctor/prescriptions gets
export type PrescriptionFormValues = {
  appointmentId: string
  diagnosis: string
  medicines: PrescriptionMedicine[]
  advice: string
  followUpDate: string
}

// CHANGED: what PUT /doctor/prescriptions/:id gets (the visit can't change)
export type PrescriptionUpdateRequest = Omit<PrescriptionFormValues, "appointmentId">