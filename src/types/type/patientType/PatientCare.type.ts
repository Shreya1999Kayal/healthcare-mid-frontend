import type { BloodGroup } from "../public/Blood.type"
import type { BloodComponent, RequestUrgency } from "../hospitalType/HospitalBlood.type" // CHANGED: same values as backend

// ---------- Appointments ----------
export type PatientAppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no-show" // CHANGED

export type PatientAppointmentTab = "upcoming" | "past" | "cancelled"

export type PatientAppointmentPaymentStatus = "unpaid" | "paid" | "refunded" // CHANGED

// CHANGED: same shape as backend toAppointmentData
export type PatientAppointmentDoctor = {
  id: string // Doctor _id
  name: string
  specialisation: string
  photo: string
}

export type PatientAppointmentChamber = {
  id: string
  name: string
  address: string
  room: string
}

export type PatientAppointment = {
  id: string
  date: string // yyyy-mm-dd
  time: string // "9:30 AM" (CHANGED: was 24-hour)
  reason: string
  fee: number
  paymentStatus: PatientAppointmentPaymentStatus // CHANGED: backend toAppointmentData sends it
  status: PatientAppointmentStatus
  cancelReason: string
  cancelledBy: "patient" | "doctor" | "system" | "" // CHANGED: + system
  doctor: PatientAppointmentDoctor | null
  chamber: PatientAppointmentChamber | null
  createdAt: string
}

// CHANGED: reschedule form (PatientBookingValues / PatientBookingErrors removed)
export type PatientRescheduleValues = {
  chamberId: string
  date: string
  time: string
}

// one field changed in the reschedule form
export type PatientRescheduleField = {
  name: keyof PatientRescheduleValues
  value: string
}

export type PatientCancelPayload = {
  id: string
  cancelReason: string
}

export type PatientReschedulePayload = {
  id: string
  values: PatientRescheduleValues
}

// ---------- Medical records ----------
// CHANGED: same 6 values as backend MEDICAL_RECORD_TYPES
export type PatientRecordType = "lab-report" | "scan" | "discharge-summary" | "prescription" | "vaccination" | "other"

// CHANGED: uploaded file (same shape as backend toMedicalRecordData.file)
export type PatientRecordFile = {
  fileName: string
  url: string
  fileType: string
  isPdf: boolean
}

// CHANGED: API shape (addedBy / doctor removed - API has only patient uploads)
export type PatientRecord = {
  id: string
  title: string
  recordType: PatientRecordType
  recordDate: string // "2026-11-20" (helper cuts the ISO date)
  doctorName: string
  hospitalName: string
  notes: string
  file: PatientRecordFile
  createdAt: string // upload date
}

// CHANGED: form values (file is NOT here - File can't go in Redux)
export type PatientRecordValues = {
  title: string
  recordType: string
  recordDate: string
  doctorName: string
  hospitalName: string
  notes: string
}

// CHANGED: "file" added for the file input error
export type PatientRecordErrors = Partial<Record<keyof PatientRecordValues | "file", string>>

// CHANGED: changeField payload
export type PatientRecordField = {
  name: keyof PatientRecordValues
  value: string
}

// CHANGED: "" = form closed
export type PatientRecordFormMode = "" | "add" | "edit"

// CHANGED: updateRecordThunk payload
export type PatientRecordUpdatePayload = {
  id: string
  formData: FormData
}

// ---------- Prescriptions ----------
export type PatientMedicine = {
  name: string
  dose: string
  timing: string
  days: number
}

export type PatientPrescription = {
  id: string
  appointmentId: string
  doctor: string
  speciality: string
  hospital: string
  date: string
  diagnosis: string
  medicines: PatientMedicine[]
  advice: string
}

// ---------- Follow-ups ----------
// CHANGED: tabs on the Follow-ups page
export type PatientFollowUpTab = "upcoming" | "overdue" | "booked" | "done" // CHANGED

// CHANGED: same shape as backend getMyFollowUps (toPrescriptionData + booking info)
export type PatientFollowUpDoctor = {
  id: string // Doctor _id
  name: string
  specialisation: string
  qualification: string
  registrationNo: string
}

export type PatientFollowUp = {
  id: string // Prescription _id
  diagnosis: string
  medicines: PatientMedicine[]
  advice: string
  followUpDate: string // yyyy-mm-dd
  visitDate: string // yyyy-mm-dd
  visitTime: string // "9:30 AM"
  appointmentId: string | null
  doctor: PatientFollowUpDoctor | null
  chamber: PatientAppointmentChamber | null
  followUpStatus: "due" | "reminded" | "done" // CHANGED
  isBooked: boolean
  bookedDate: string // "" when not booked
  bookedTime: string
  createdAt: string
}

// CHANGED: API shape of one prescription (backend toPrescriptionData)
// Same as PatientFollowUp without the booking fields
export type PatientPrescriptionData = {
  id: string // Prescription _id
  diagnosis: string
  medicines: PatientMedicine[]
  advice: string
  followUpDate: string // "" when no follow-up
  visitDate: string // yyyy-mm-dd
  visitTime: string
  appointmentId: string | null
  doctor: PatientFollowUpDoctor | null // null = doctor removed
  chamber: PatientAppointmentChamber | null
  createdAt: string
}

// ---------- Blood requests ----------
// one request -> many providers (hospital / blood bank / donor), ₹20 per provider

export type PatientBloodTargetType = "hospital" | "bloodBank" | "donor"

// whole request (same as backend PATIENT_BLOOD_STATUS)
export type PatientBloodRequestStatus = "awaitingPayment" | "waiting" | "accepted" | "dispatched" | "delivered" | "donated" | "closed"

// one provider row (same as backend BLOOD_TARGET_STATUS)
export type PatientBloodTargetStatus =
  | "pending"
  | "accepted"
  | "dispatched"
  | "delivered"
  | "donated"
  | "rejected"
  | "cancelled"
  | "autoCancelled"
  | "expired"

export type PatientRefundStatus = "none" | "processing" | "refunded" | "failed"

// same shape as backend toTargetData
export type PatientBloodTarget = {
  id: string
  targetType: PatientBloodTargetType
  name: string
  city: string
  status: PatientBloodTargetStatus
  rejectReason: string
  refundAmount: number // ₹20
  refundStatus: PatientRefundStatus
  acceptedAt: string | null
  dispatchedAt: string | null
  deliveredAt: string | null
  donatedAt: string | null
  endedAt: string | null
}

// same shape as backend toRequestData
export type PatientBloodRequest = {
  id: string
  patient: string
  hospitalName: string
  hospitalCity: string
  group: BloodGroup
  component: BloodComponent
  units: number
  urgency: RequestUrgency
  requiredBy: string // yyyy-mm-dd
  requestedOn: string // yyyy-mm-dd
  note: string
  prescriptionUrl: string
  testReportUrl: string
  targetCount: number
  unitAmount: number // CHANGED: ₹ units x 20 (once)
  providerAmount: number // CHANGED: ₹ providers x 30
  totalAmount: number // ₹ unitAmount + providerAmount
  unitRefundStatus: PatientRefundStatus // CHANGED: unit charge back when nobody accepts
  status: PatientBloodRequestStatus
  paidAt: string | null
  expiresAt: string | null
  receivedAt: string | null
  acceptedTargetId: string | null
  targets: PatientBloodTarget[]
}

// CHANGED: bloodBankId removed (providers are picked in step 2)
export type PatientBloodRequestValues = {
  patient: string
  hospitalName: string
  hospitalCity: string
  group: string
  component: string
  units: string
  urgency: string
  requiredBy: string
  note: string
}

export type PatientBloodFileKey = "prescription" | "testReport"

// CHANGED: + the two file errors
export type PatientBloodRequestErrors = Partial<Record<keyof PatientBloodRequestValues | PatientBloodFileKey, string>>

export type PatientBloodRequestField = {
  name: keyof PatientBloodRequestValues
  value: string
}

// CHANGED: File can't go in Redux -> kept in a ref on the page
export type PatientBloodFiles = Record<PatientBloodFileKey, File | null>

export type PatientBloodFileName = {
  key: PatientBloodFileKey
  name: string
}

// GET /patient/blood-requests/providers
export type PatientBloodProvider = {
  id: string
  type: PatientBloodTargetType
  name: string
  city: string
  units: number | null // null = donor (no stock)
  bloodGroup?: string
  bio?: string
  profilePhoto?: string
}

// one ticked provider in step 2
export type PatientBloodChosen = {
  targetType: PatientBloodTargetType
  targetId: string
  name: string
}

export type PatientBloodProviderQuery = {
  type: PatientBloodTargetType
  group: string
  city?: string
}

export type PatientBloodTargetCancel = {
  requestId: string
  targetId: string
}

export type PatientBloodPayStatus = "idle" | "saving" | "paying" | "verifying" | "failed"

// create-order data from the backend
export type PatientBloodOrder = {
  orderId: string
  amount: number // paise
  currency: string
  keyId: string
  requestId: string
}

// ---------- Favourites ---------- // CHANGED: API shape (bloodBank comes later with the blood part)
export type PatientFavoriteType = "doctor" | "hospital"

export type PatientFavoriteFilter = "all" | PatientFavoriteType // CHANGED: tabs

export type PatientFavorite = {
  id: string // Favorite _id
  favoriteType: PatientFavoriteType
  itemId: string // Doctor _id or Hospital _id
  name: string
  detail: string // specialisation / city
  phone: string
  photo: string
}

// CHANGED: only ids, for the heart buttons
export type PatientSavedId = {
  id: string
  favoriteType: PatientFavoriteType
  itemId: string
}

export type PatientAddFavoriteRequest = {
  favoriteType: PatientFavoriteType
  itemId: string
}

// ---------- Reviews ----------
export type PatientReviewTarget = "doctor" | "hospital" | "bloodBank" | "camp" | "donor"

// pending = waiting for the admin; approved = published
export type PatientReviewStatus = "pending" | "approved" | "rejected"

export type PatientReview = {
  id: string
  target: PatientReviewTarget
  targetName: string
  sourceId: string // appointment / blood request / camp visit the review is about
  rating: number
  comment: string
  postedOn: string
  status: PatientReviewStatus
}

// Something the patient is allowed to review (built from completed visits)
export type PatientReviewOption = {
  key: string // "doctor-pa3"
  target: PatientReviewTarget
  targetName: string
  sourceId: string
  label: string
}

export type PatientReviewValues = {
  optionKey: string
  rating: number
  comment: string
}

export type PatientReviewErrors = Partial<Record<keyof PatientReviewValues, string>>

// A camp where the patient donated blood
export type PatientCampVisit = {
  id: string
  campName: string
  date: string
}

// ---------- Reviews (API) ----------
// CHANGED: new types for the reviews API (old mock types above are left as they are)

export type PatientReviewTab = "write" | "my"

// CHANGED: bloodBank added
export type PatientReviewApiTarget = "doctor" | "hospital" | "bloodBank" | "donor"

// same shape as backend getEligibleAppointments
export type PatientReviewAppointment = {
  appointmentId: string // "" for blood bank items
  bloodRequestId?: string // CHANGED: only blood bank items
  donorBloodTargetId?: string
  targetType: PatientReviewApiTarget
  date: string // yyyy-mm-dd
  time: string // "" for blood bank items
  doctorName: string
  specialisation: string
  doctorPhoto: string
  hospitalName: string
  hospitalPhoto: string
  bloodBankName?: string // CHANGED
  donorName?: string
  group?: string // CHANGED
  units?: number // CHANGED
}

// same shape as backend toFeedbackData
export type PatientApiReview = {
  _id: string
  appointmentId: string | null // CHANGED: null for blood bank
  bloodRequestId: string | null // CHANGED
  donorBloodTargetId: string | null
  targetType: PatientReviewApiTarget
  doctorId: string | null
  doctorName: string
  specialisation: string
  doctorPhoto: string
  hospitalId: string | null
  hospitalName: string
  hospitalPhoto: string
  bloodBankId: string | null // CHANGED
  bloodBankName: string // CHANGED
  donorId: string | null
  donorName: string
  rating: number
  comment: string
  status: PatientReviewStatus
  adminNote: string // reason when rejected
  createdAt: string
}

// body for POST /patient/reviews
export type PatientReviewFormValues = {
  appointmentId: string
  bloodRequestId: string // CHANGED
  donorBloodTargetId: string
  targetType: PatientReviewApiTarget
  rating: number
  comment: string
}

export type PatientReviewFormErrors = Partial<Record<"rating" | "comment", string>>

// CHANGED: one field changed in the form (same idea as PatientRescheduleField)
export type PatientReviewFormField = {
  name: "rating" | "comment"
  value: string | number
}
