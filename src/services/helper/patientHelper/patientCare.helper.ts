import { PATIENT_TODAY } from "../../../constants/patientConstants/patientDashboard.constants"
import {
  
  PATIENT_MAX_BLOOD_UNITS,
  PATIENT_REVIEW_MIN,
  PATIENT_REVIEW_MAX, // CHANGED
  PATIENT_BLOOD_FILE_MAX_MB, // CHANGED
  PATIENT_BLOOD_FILE_TYPES, // CHANGED
  patientBloodProgress, // CHANGED
} from "../../../constants/patientConstants/patientCare.constants"
import { PATIENT_RECORD_FILE_TYPES, PATIENT_RECORD_MAX_SIZE } from "../../../constants/patientConstants/patientCare.constants" // CHANGED
import { formatPatientDate } from "./patientDashboard.helper"
import { getPatientTodayIso } from "./patientDoctor.helper" // CHANGED: real today (PATIENT_TODAY is a fixed mock date)
import type { ApiResponse } from "../../../types/interface/auth.interface" // CHANGED
import type {
  PatientPaymentOrder,
  PatientPaymentHistoryItem, // CHANGED: Payments list + receipt
  PatientPaymentTab, // CHANGED: Payments tabs
  PatientPaymentTotals, // CHANGED: summary cards
} from "../../../types/type/patientType/PatientPayment.type"
import type {
  PatientAppointment,
  PatientAppointmentTab,
  PatientBloodChosen, // CHANGED
  PatientBloodFiles, // CHANGED
  PatientBloodOrder, // CHANGED
  PatientBloodProvider, // CHANGED
  PatientBloodRequest,
  PatientBloodRequestStatus, // CHANGED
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
  if (appointment.status === "no-show") return "past" // CHANGED: missed today -> Past, not Upcoming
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

// CHANGED: dashboard "Active blood requests" (waiting / accepted / on the way)
export const isActiveBloodRequest = (request: PatientBloodRequest) =>
  request.status === "waiting" || request.status === "accepted" || request.status === "dispatched"

// CHANGED: patient can cancel only while nobody accepted
export const isCancellableBloodRequest = (request: PatientBloodRequest) =>
  request.status === "waiting" && !request.acceptedTargetId

export const countPendingTargets = (request: PatientBloodRequest) =>
  request.targets.filter((target) => target.status === "pending").length

// CHANGED: PDF or image, 2 MB max ("" = ok)
const checkBloodFile = (file: File | null, label: string) => {
  if (!file) return `Upload the ${label}`
  if (!PATIENT_BLOOD_FILE_TYPES.includes(file.type)) return "Only PDF, JPG, PNG or WEBP files"
  if (file.size > PATIENT_BLOOD_FILE_MAX_MB * 1024 * 1024) return `File must be ${PATIENT_BLOOD_FILE_MAX_MB} MB or less`
  return ""
}

// CHANGED: bloodBankId check removed, 2 file checks added
export const validateBloodRequest = (form: PatientBloodRequestValues, files: PatientBloodFiles): PatientBloodRequestErrors => {
  const errors: PatientBloodRequestErrors = {}
  const units = Number(form.units)

  if (!form.patient.trim()) errors.patient = "Patient name is required"
  if (!form.hospitalName.trim()) errors.hospitalName = "Hospital name is required"
  if (!form.hospitalCity.trim()) errors.hospitalCity = "Hospital city is required"
  if (!form.group) errors.group = "Pick a blood group"
  if (!form.component) errors.component = "Pick a component"
  if (form.units === "" || units < 1 || units > PATIENT_MAX_BLOOD_UNITS) errors.units = `Enter 1 to ${PATIENT_MAX_BLOOD_UNITS} units`
  if (!form.requiredBy) errors.requiredBy = "Pick a date"
  else if (form.requiredBy < getPatientTodayIso()) errors.requiredBy = "Date can't be in the past"

  const prescriptionError = checkBloodFile(files.prescription, "prescription")
  if (prescriptionError) errors.prescription = prescriptionError

  const reportError = checkBloodFile(files.testReport, "blood group test report")
  if (reportError) errors.testReport = reportError

  return errors
}

// CHANGED: form + files + ticked providers -> multipart body (keys = backend names)
export const toBloodRequestFormData = (form: PatientBloodRequestValues, files: PatientBloodFiles, chosen: PatientBloodChosen[]) => {
  const formData = new FormData()
  formData.append("patient", form.patient.trim())
  formData.append("hospitalName", form.hospitalName.trim())
  formData.append("hospitalCity", form.hospitalCity.trim())
  formData.append("group", form.group)
  formData.append("component", form.component)
  formData.append("units", form.units)
  formData.append("urgency", form.urgency)
  formData.append("requiredBy", form.requiredBy)
  formData.append("note", form.note.trim())

  // backend reads this text with JSON.parse
  const targets = chosen.map((item) => ({ targetType: item.targetType, targetId: item.targetId }))
  formData.append("targets", JSON.stringify(targets))

  if (files.prescription) formData.append("prescription", files.prescription)
  if (files.testReport) formData.append("testReport", files.testReport)
  return formData
}

// API -> data
export const getBloodRequestsFromResponse = (response: ApiResponse) => {
  const data = response.data as { bloodRequests: PatientBloodRequest[] }
  return data.bloodRequests
}

export const getBloodRequestFromResponse = (response: ApiResponse) => {
  const data = response.data as { bloodRequest: PatientBloodRequest }
  return data.bloodRequest
}

// CHANGED: step 2 list
export const getBloodProvidersFromResponse = (response: ApiResponse) => {
  const data = response.data as { providers: PatientBloodProvider[] }
  return data.providers
}

// CHANGED: Razorpay order
export const getBloodOrderFromResponse = (response: ApiResponse) => response.data as PatientBloodOrder

export const isBloodProviderChosen = (chosen: PatientBloodChosen[], provider: PatientBloodProvider) =>
  chosen.some((item) => item.targetType === provider.type && item.targetId === provider.id)

// CHANGED: "5 days" / "3 hours" left to reply ("" = time over) - was hours only
export const getBloodTimeLeft = (expiresAt: string | null) => {
  if (!expiresAt) return ""
  const msLeft = new Date(expiresAt).getTime() - Date.now()
  if (msLeft <= 0) return ""

  const hours = Math.ceil(msLeft / (60 * 60 * 1000))
  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    return `${days} day${days > 1 ? "s" : ""}`
  }
  return `${hours} hour${hours > 1 ? "s" : ""}`
}

// CHANGED: how far the progress bar is filled (-1 = closed / not paid -> no bar)
export const getBloodProgressIndex = (status: PatientBloodRequestStatus) =>
  patientBloodProgress.findIndex((step) => step.status === status)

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
  if (file.size > PATIENT_RECORD_MAX_SIZE) return "File must be 4 MB or smaller." // CHANGED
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

  // CHANGED: review the blood bank that delivered (accepted row is a blood bank)
  bloodRequests.forEach((request) => {
    const accepted = request.targets.find((target) => target.id === request.acceptedTargetId)
    if (request.status !== "delivered" || !accepted || accepted.targetType !== "bloodBank") return
    options.push({
      key: `bloodBank-${request.id}`,
      target: "bloodBank",
      targetName: accepted.name,
      sourceId: request.id,
      label: `${accepted.name} (${request.group} delivered)`,
    })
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

// CHANGED: name shown on review cards / form (blood bank added)
export const getReviewName = (item: {
  targetType: string
  doctorName: string
  hospitalName: string
  bloodBankName?: string
  donorName?: string
}) => {
  if (item.targetType === "hospital") return item.hospitalName || "Hospital"
  if (item.targetType === "bloodBank") return item.bloodBankName || "Blood bank"
  if (item.targetType === "donor") return item.donorName || "Donor"
  return item.doctorName || "Doctor removed"
}

// CHANGED: the id a review is about (appointment, or blood request for blood bank)
export const getReviewSourceId = (item: {
  targetType: string
  appointmentId: string | null
  bloodRequestId?: string | null
  donorBloodTargetId?: string | null
}) => item.targetType === "donor"
  ? item.donorBloodTargetId ?? ""
  : item.targetType === "bloodBank"
    ? item.bloodRequestId ?? ""
    : item.targetType === "hospital" && item.bloodRequestId
      ? item.bloodRequestId // CHANGED: hospital that delivered blood
      : item.appointmentId ?? ""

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

// CHANGED: done first, then booked, past date = overdue, else upcoming
export const getFollowUpTab = (followUp: PatientFollowUp): PatientFollowUpTab => {
  if (followUp.followUpStatus === "done") return "done" // CHANGED: checked first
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

// CHANGED: new. Full refund = whole amount, blood = only the refunded part
export const getRefundedAmount = (payment: PatientPaymentHistoryItem) =>
  payment.status === "refunded" ? payment.amount : payment.refundedAmount

// CHANGED: Refunded tab also shows partly refunded blood payments
export const filterPaymentsByTab = (payments: PatientPaymentHistoryItem[], tab: PatientPaymentTab) => {
  if (tab === "all") return payments
  if (tab === "refunded") return payments.filter((payment) => getRefundedAmount(payment) > 0)
  return payments.filter((payment) => payment.status === tab)
}

export const getPaymentTotals = (payments: PatientPaymentHistoryItem[]) => {
  const totals: PatientPaymentTotals = { paidAmount: 0, paidCount: 0, refundedAmount: 0, failedCount: 0 }

  payments.forEach((payment) => {
    const refunded = getRefundedAmount(payment) // CHANGED
    totals.refundedAmount = totals.refundedAmount + refunded // CHANGED: blood refunds counted too
    if (payment.status === "paid") {
      totals.paidAmount = totals.paidAmount + payment.amount - refunded // CHANGED: money really spent
      totals.paidCount = totals.paidCount + 1
    }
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
