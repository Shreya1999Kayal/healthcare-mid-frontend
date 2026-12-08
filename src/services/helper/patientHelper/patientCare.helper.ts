import { PATIENT_TODAY } from "../../../constants/patientConstants/patientDashboard.constants"
import {
  PATIENT_ALL,
  PATIENT_MAX_BLOOD_UNITS,
  PATIENT_REVIEW_MIN,
  PATIENT_REVIEW_MAX, // CHANGED
} from "../../../constants/patientConstants/patientCare.constants"
import { PATIENT_RECORD_FILE_TYPES, PATIENT_RECORD_MAX_SIZE } from "../../../constants/patientConstants/patientCare.constants" // CHANGED
import { formatPatientDate } from "./patientDashboard.helper"
import { getPatientTodayIso } from "./patientDoctor.helper" // CHANGED: real today (PATIENT_TODAY is a fixed mock date)
import type { ApiResponse } from "../../../types/interface/auth.interface" // CHANGED
import type { BloodGroup } from "../../../types/type/public/Blood.type"
import type {
  PatientPaymentOrder,
  PatientPaymentHistoryItem, // CHANGED: Payments list + receipt
  PatientPaymentTab, // CHANGED: Payments tabs
  PatientPaymentTotals, // CHANGED: summary cards
} from "../../../types/type/patientType/PatientPayment.type"
import type {
  PatientAppointment,
  PatientAppointmentTab,
  PatientBloodRequest,
  PatientBloodRequestErrors,
  PatientBloodRequestValues,
  PatientCampVisit,
  PatientFollowUp, // CHANGED
  PatientFollowUpTab, // CHANGED
  PatientPrescription, // CHANGED
  PatientPrescriptionData, // CHANGED: prescriptions from API
  PatientRecord,
  PatientRecordErrors,
  PatientRecordFormMode, // CHANGED
  PatientRecordValues,
  PatientReview,
  PatientReviewErrors,
  PatientReviewOption,
  PatientReviewValues,
  PatientApiReview, // CHANGED
  PatientReviewAppointment, // CHANGED
  PatientReviewFormErrors, // CHANGED
  PatientReviewFormValues, // CHANGED
  PatientRescheduleValues, // CHANGED: booking types removed
  PatientFavorite, // CHANGED: Saved
  PatientFavoriteFilter, // CHANGED
  PatientSavedId, // CHANGED
} from "../../../types/type/patientType/PatientCare.type"

// ---------- Appointments ----------

// CHANGED: API data (each API puts its data in response.data)
export const getAppointmentsFromResponse = (response: ApiResponse) => {
  const data = response.data as { appointments: PatientAppointment[] }
  return data.appointments
}

export const getAppointmentFromResponse = (response: ApiResponse) => {
  const data = response.data as { appointment: PatientAppointment }
  return data.appointment
}

// CHANGED: create-order data, same style as getAppointmentFromResponse
export const getPaymentOrderFromResponse = (response: ApiResponse) => response.data as PatientPaymentOrder

// CHANGED: "9:30 AM" -> 570, so 9:30 AM comes before 10:00 AM
export const timeToMinutes = (time: string) => {
  const [clock, period] = time.split(" ")
  const [hours, minutes] = clock.split(":").map(Number)
  return ((hours % 12) + (period === "PM" ? 12 : 0)) * 60 + minutes
}

// "yyyy-mm-dd" strings can be compared directly
export const getAppointmentTab = (appointment: PatientAppointment): PatientAppointmentTab => {
  if (appointment.status === "cancelled") return "cancelled"
  if (appointment.status === "completed" || appointment.date < getPatientTodayIso()) return "past" // CHANGED: real today
  return "upcoming"
}

// Earliest first (CHANGED: time compared as minutes, not text)
export const sortAppointments = (appointments: PatientAppointment[]) =>
  [...appointments].sort((a, b) =>
    a.date === b.date ? timeToMinutes(a.time) - timeToMinutes(b.time) : a.date.localeCompare(b.date),
  )

// Cancel or reschedule only while pending / confirmed and not in the past
export const canChangeAppointment = (appointment: PatientAppointment) =>
  (appointment.status === "pending" || appointment.status === "confirmed") && appointment.date >= getPatientTodayIso() // CHANGED

export const getNextAppointment = (appointments: PatientAppointment[]) =>
  sortAppointments(appointments.filter((appointment) => getAppointmentTab(appointment) === "upcoming"))[0]

// CHANGED: only "is everything picked" (slot taken / past time is checked by the backend)
export const validateReschedule = (form: PatientRescheduleValues) => {
  if (!form.chamberId) return "Pick a chamber"
  if (!form.date) return "Pick a date"
  if (form.date < getPatientTodayIso()) return "Date can't be in the past"
  if (!form.time) return "Pick a slot"
  return ""
}

// ---------- Blood requests ----------

export const isActiveBloodRequest = (request: PatientBloodRequest) =>
  request.status === "pending" || request.status === "accepted"

export const validateBloodRequest = (form: PatientBloodRequestValues): PatientBloodRequestErrors => {
  const errors: PatientBloodRequestErrors = {}
  const units = Number(form.units)

  if (!form.bloodGroup) errors.bloodGroup = "Pick a blood group"
  if (form.units === "" || units < 1 || units > PATIENT_MAX_BLOOD_UNITS) errors.units = `Enter 1 to ${PATIENT_MAX_BLOOD_UNITS} units`
  if (!form.neededBy) errors.neededBy = "Pick a date"
  else if (form.neededBy < PATIENT_TODAY) errors.neededBy = "Date can't be in the past"
  if (!form.hospital) errors.hospital = "Pick the hospital"

  return errors
}

export const fromBloodRequestValues = (form: PatientBloodRequestValues): PatientBloodRequest => ({
  id: `pbr${Date.now()}`,
  bloodGroup: form.bloodGroup as BloodGroup,
  units: Number(form.units),
  neededBy: form.neededBy,
  hospital: form.hospital,
  bloodBank: "",
  emergency: form.emergency,
  note: form.note.trim(),
  requestedOn: PATIENT_TODAY,
  status: "pending",
})

// ---------- Medical records ----------

// CHANGED: API sends "2026-11-20T00:00:00.000Z" -> keep "2026-11-20" (date input + formatPatientDate need this)
const toRecord = (record: PatientRecord): PatientRecord => ({
  ...record,
  recordDate: record.recordDate.slice(0, 10),
})

// CHANGED: API data
export const getRecordsFromResponse = (response: ApiResponse) => {
  const data = response.data as { records: PatientRecord[] }
  return data.records.map(toRecord)
}

export const getRecordFromResponse = (response: ApiResponse) => {
  const data = response.data as { record: PatientRecord }
  return toRecord(data.record)
}

export const getDeletedRecordId = (response: ApiResponse) => {
  const data = response.data as { id: string }
  return data.id
}

// CHANGED: same check as backend uploadMiddleware, "" means OK
export const getRecordFileError = (file: File) => {
  if (!PATIENT_RECORD_FILE_TYPES.includes(file.type)) return "Only PDF, JPG, PNG or WEBP files are allowed."
  if (file.size > PATIENT_RECORD_MAX_SIZE) return "File must be 5 MB or smaller."
  return ""
}

// CHANGED: file required only when adding (edit keeps the old file)
export const validateRecord = (
  form: PatientRecordValues,
  file: File | null,
  mode: PatientRecordFormMode,
): PatientRecordErrors => {
  const errors: PatientRecordErrors = {}

  if (!form.title.trim()) errors.title = "Title is required"
  if (!form.recordType) errors.recordType = "Pick a type"
  if (!form.recordDate) errors.recordDate = "Pick the report date"
  else if (form.recordDate > getPatientTodayIso()) errors.recordDate = "Date can't be in the future"

  if (file) {
    const fileError = getRecordFileError(file)
    if (fileError) errors.file = fileError
  } else if (mode === "add") {
    errors.file = "Choose a PDF or image"
  }

  return errors
}

// CHANGED: multipart body, file key must be "file" (backend medicalRecordUpload)
export const toRecordFormData = (form: PatientRecordValues, file: File | null) => {
  const formData = new FormData()
  formData.append("title", form.title.trim())
  formData.append("recordType", form.recordType)
  formData.append("recordDate", form.recordDate)
  formData.append("doctorName", form.doctorName.trim())
  formData.append("hospitalName", form.hospitalName.trim())
  formData.append("notes", form.notes.trim())
  if (file) formData.append("file", file) // edit without a new file -> old file stays
  return formData
}

// CHANGED: fill the form when Edit is clicked
export const toRecordValues = (record: PatientRecord): PatientRecordValues => ({
  title: record.title,
  recordType: record.recordType,
  recordDate: record.recordDate,
  doctorName: record.doctorName,
  hospitalName: record.hospitalName,
  notes: record.notes,
})

// CHANGED: only "from" date here (type is filtered by the API, order comes from the API)
export const filterRecords = (records: PatientRecord[], fromDate: string) =>
  records.filter((record) => !fromDate || record.recordDate >= fromDate)

// ---------- Reviews ----------

// What the patient may review: completed visits (doctor + hospital), delivered blood, camps donated at.
// One review per visit and target; already reviewed ones are left out.
export const getReviewOptions = (
  appointments: PatientAppointment[],
  bloodRequests: PatientBloodRequest[],
  campVisits: PatientCampVisit[],
  reviews: PatientReview[],
): PatientReviewOption[] => {
  const options: PatientReviewOption[] = []

  appointments
    .filter((appointment) => appointment.status === "completed")
    .forEach((appointment) => {
      const visit = `visit on ${formatPatientDate(appointment.date)}`
      // CHANGED: doctor / chamber are objects now
      const doctorName = appointment.doctor ? appointment.doctor.name : "Doctor"
      const placeName = appointment.chamber ? appointment.chamber.name : "Chamber"
      options.push({ key: `doctor-${appointment.id}`, target: "doctor", targetName: doctorName, sourceId: appointment.id, label: `${doctorName} (${visit})` })
      options.push({ key: `hospital-${appointment.id}`, target: "hospital", targetName: placeName, sourceId: appointment.id, label: `${placeName} (${visit})` })
    })

  bloodRequests
    .filter((request) => request.status === "delivered" && request.bloodBank)
    .forEach((request) => {
      options.push({ key: `bloodBank-${request.id}`, target: "bloodBank", targetName: request.bloodBank, sourceId: request.id, label: `${request.bloodBank} (${request.bloodGroup} delivered)` })
    })

  campVisits.forEach((visit) => {
    options.push({ key: `camp-${visit.id}`, target: "camp", targetName: visit.campName, sourceId: visit.id, label: `${visit.campName} (donated on ${formatPatientDate(visit.date)})` })
  })

  return options.filter((option) => !reviews.some((review) => review.target === option.target && review.sourceId === option.sourceId))
}

export const validateReview = (form: PatientReviewValues): PatientReviewErrors => {
  const errors: PatientReviewErrors = {}

  if (!form.optionKey) errors.optionKey = "Pick what you are reviewing"
  if (form.rating < 1 || form.rating > 5) errors.rating = "Give 1 to 5 stars"
  if (form.comment.trim().length < PATIENT_REVIEW_MIN) errors.comment = `Write at least ${PATIENT_REVIEW_MIN} characters`

  return errors
}

// New reviews always wait for the admin
export const fromReviewValues = (form: PatientReviewValues, options: PatientReviewOption[]): PatientReview => {
  const option = options.find((item) => item.key === form.optionKey)

  return {
    id: `pr${Date.now()}`,
    target: option?.target ?? "doctor",
    targetName: option?.targetName ?? "",
    sourceId: option?.sourceId ?? "",
    rating: form.rating,
    comment: form.comment.trim(),
    postedOn: PATIENT_TODAY,
    status: "pending",
  }
}

// CHANGED: API data
export const getReviewsFromResponse = (response: ApiResponse) => {
  const data = response.data as { feedbacks: PatientApiReview[] }
  return data.feedbacks
}

export const getReviewFromResponse = (response: ApiResponse) => {
  const data = response.data as { feedback: PatientApiReview }
  return data.feedback
}

export const getReviewAppointmentsFromResponse = (response: ApiResponse) => {
  const data = response.data as { appointments: PatientReviewAppointment[] }
  return data.appointments
}

// CHANGED: name shown on review cards / form
export const getReviewName = (item: { targetType: string; doctorName: string; hospitalName: string }) =>
  item.targetType === "hospital" ? item.hospitalName || "Hospital" : item.doctorName || "Doctor removed"

// CHANGED: same rules as backend createFeedbackSchema
export const validateReviewForm = (form: PatientReviewFormValues): PatientReviewFormErrors => {
  const errors: PatientReviewFormErrors = {}
  const length = form.comment.trim().length

  if (form.rating < 1 || form.rating > 5) errors.rating = "Give 1 to 5 stars"
  if (length < PATIENT_REVIEW_MIN) errors.comment = `Write at least ${PATIENT_REVIEW_MIN} characters`
  else if (length > PATIENT_REVIEW_MAX) errors.comment = `Comment cannot exceed ${PATIENT_REVIEW_MAX} characters`

  return errors
}

// ---------- Follow-ups ----------

// CHANGED: API data
export const getFollowUpsFromResponse = (response: ApiResponse) => {
  const data = response.data as { followUps: PatientFollowUp[] }
  return data.followUps
}

// CHANGED: booked first, then past date = overdue, else upcoming
export const getFollowUpTab = (followUp: PatientFollowUp): PatientFollowUpTab => {
  if (followUp.isBooked) return "booked"
  if (followUp.followUpDate < getPatientTodayIso()) return "overdue"
  return "upcoming"
}

// CHANGED: "Today", "In 3 days", "2 days late"
export const getFollowUpDaysLeft = (followUpDate: string) => {
  const oneDay = 24 * 60 * 60 * 1000
  const diff = Math.round((new Date(followUpDate).getTime() - new Date(getPatientTodayIso()).getTime()) / oneDay)

  if (diff === 0) return "Today"
  if (diff === 1) return "Tomorrow"
  if (diff > 1) return `In ${diff} days`
  if (diff === -1) return "1 day late"
  return `${-diff} days late`
}

// CHANGED: PatientPrescriptionModal uses the old shape -> convert, so the modal stays unchanged
export const toFollowUpPrescription = (followUp: PatientFollowUp): PatientPrescription => ({
  id: followUp.id,
  appointmentId: followUp.appointmentId ?? "",
  doctor: followUp.doctor ? followUp.doctor.name : "Doctor removed",
  speciality: followUp.doctor ? followUp.doctor.specialisation : "",
  hospital: followUp.chamber ? followUp.chamber.name : "",
  date: followUp.visitDate,
  diagnosis: followUp.diagnosis,
  medicines: followUp.medicines,
  advice: followUp.advice,
})

// CHANGED: read the list from the API response
export const getPrescriptionsFromResponse = (response: ApiResponse) => {
  const data = response.data as { prescriptions: PatientPrescriptionData[] }
  return data.prescriptions
}

// CHANGED: API shape -> old shape, so the card and PatientPrescriptionModal stay unchanged
export const toPatientPrescription = (prescription: PatientPrescriptionData): PatientPrescription => ({
  id: prescription.id,
  appointmentId: prescription.appointmentId ?? "",
  doctor: prescription.doctor ? prescription.doctor.name : "Doctor removed",
  speciality: prescription.doctor ? prescription.doctor.specialisation : "",
  hospital: prescription.chamber ? prescription.chamber.name : "",
  date: prescription.visitDate,
  diagnosis: prescription.diagnosis,
  medicines: prescription.medicines,
  advice: prescription.advice,
})

// ---------- Payments ----------

// CHANGED: API data
export const getPaymentsFromResponse = (response: ApiResponse) => {
  const data = response.data as { payments: PatientPaymentHistoryItem[] }
  return data.payments
}

export const getReceiptFromResponse = (response: ApiResponse) => {
  const data = response.data as { receipt: PatientPaymentHistoryItem }
  return data.receipt
}

// CHANGED: "all" shows everything, other tabs = same status
export const filterPaymentsByTab = (payments: PatientPaymentHistoryItem[], tab: PatientPaymentTab) =>
  tab === "all" ? payments : payments.filter((payment) => payment.status === tab)

// CHANGED: numbers for the 3 summary cards
export const getPaymentTotals = (payments: PatientPaymentHistoryItem[]) => {
  const totals: PatientPaymentTotals = { paidAmount: 0, paidCount: 0, refundedAmount: 0, failedCount: 0 }

  payments.forEach((payment) => {
    if (payment.status === "paid") {
      totals.paidAmount = totals.paidAmount + payment.amount
      totals.paidCount = totals.paidCount + 1
    }
    if (payment.status === "refunded") totals.refundedAmount = totals.refundedAmount + payment.amount
    if (payment.status === "failed") totals.failedCount = totals.failedCount + 1
  })

  return totals
}

// CHANGED: receipt only when money was received
export const hasReceipt = (payment: PatientPaymentHistoryItem) =>
  payment.status === "paid" || payment.status === "refunded"

// CHANGED: "2026-12-06T10:20:00.000Z" -> "2026-12-06" (formatPatientDate takes yyyy-mm-dd)
export const toDateOnly = (value: string) => value.slice(0, 10)

// ---------- Saved ---------- // CHANGED

export const getFavoritesFromResponse = (response: ApiResponse) => {
  const data = response.data as { favorites: PatientFavorite[] }
  return data.favorites
}

export const getSavedIdsFromResponse = (response: ApiResponse) => {
  const data = response.data as { saved: PatientSavedId[] }
  return data.saved
}

export const getSavedIdFromResponse = (response: ApiResponse) => {
  const data = response.data as { favorite: PatientSavedId }
  return data.favorite
}

// saved entry of one doctor / hospital (undefined = not saved)
export const findSavedId = (savedIds: PatientSavedId[], favoriteType: string, itemId: string) =>
  savedIds.find((item) => item.favoriteType === favoriteType && item.itemId === itemId)

// Saved page tab
export const filterFavorites = (favorites: PatientFavorite[], filter: PatientFavoriteFilter) =>
  favorites.filter((item) => filter === "all" || item.favoriteType === filter)
