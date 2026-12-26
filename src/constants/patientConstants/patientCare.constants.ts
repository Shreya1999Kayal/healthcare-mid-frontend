import type { PatientStatusStyle } from "../../types/type/patientType/PatientDashboard.type"
import type {
  PatientAppointmentPaymentStatus, // CHANGED
  PatientAppointmentStatus,
  PatientAppointmentTab,
  PatientBloodRequestStatus, // CHANGED: PatientBloodRequest removed (mock deleted)
  PatientBloodTargetStatus, // CHANGED
  PatientBloodTargetType, // CHANGED
  PatientRefundStatus, // CHANGED
  PatientBloodFileKey, // CHANGED
  PatientBloodRequestValues,
  PatientCampVisit,
  PatientFavoriteFilter, // CHANGED
  PatientFollowUpTab, // CHANGED
  PatientRecordType,
  PatientRecordValues,
  PatientRescheduleValues, // CHANGED
  PatientReview,
  PatientReviewStatus,
  PatientReviewTarget,
  PatientReviewValues,
  PatientReviewFormValues, // CHANGED
  PatientReviewTab, // CHANGED
  PatientReviewApiTarget, // CHANGED
} from "../../types/type/patientType/PatientCare.type"
import type {
  PatientPaymentHistoryStatus, // CHANGED
  PatientPaymentTab, // CHANGED
} from "../../types/type/patientType/PatientPayment.type"

// Value of the "All ..." option in selects
export const PATIENT_ALL = "all"

export const PATIENT_MAX_BLOOD_UNITS = 10 // CHANGED: same as backend BLOOD_REQUEST_UNITS_MAX
export const PATIENT_REVIEW_MIN = 10
export const PATIENT_REVIEW_MAX = 500 // CHANGED: same as backend REVIEW_COMMENT_MAX

// CHANGED: same rules as backend medicalRecordUpload
export const PATIENT_RECORD_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"]
export const PATIENT_RECORD_MAX_SIZE = 4 * 1024 * 1024 // CHANGED: 4 MB, same as backend

export const patientAppointmentTabs: { value: PatientAppointmentTab; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
  { value: "cancelled", label: "Cancelled" },
]

export const patientAppointmentStatusStyles: Record<PatientAppointmentStatus, PatientStatusStyle> = {
  pending: { label: "Waiting for doctor", className: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmed", className: "bg-patient-bg-soft text-patient-primary-dark" },
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600" },
  "no-show": { label: "Missed", className: "bg-slate-100 text-slate-600" }, // CHANGED
}

// CHANGED: same as --color-patient-primary (Razorpay needs a plain hex)
export const PATIENT_THEME_COLOR = "#0f9d76"

// CHANGED: badge for paid / refunded bookings
export const patientPaymentStatusStyles: Record<PatientAppointmentPaymentStatus, PatientStatusStyle> = {
  unpaid: { label: "Unpaid", className: "bg-slate-100 text-slate-600" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700" },
  refunded: { label: "Refunded", className: "bg-sky-50 text-sky-700" },
}

// CHANGED: Follow-ups tabs + badge
export const patientFollowUpTabs: { value: PatientFollowUpTab; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "overdue", label: "Overdue" },
  { value: "booked", label: "Booked" },
  { value: "done", label: "Done" }, // CHANGED
]

export const patientFollowUpStatusStyles: Record<PatientFollowUpTab, PatientStatusStyle> = {
  upcoming: { label: "Due soon", className: "bg-patient-bg-soft text-patient-primary-dark" },
  overdue: { label: "Overdue", className: "bg-red-50 text-red-600" },
  booked: { label: "Booked", className: "bg-emerald-50 text-emerald-700" },
  done: { label: "Done", className: "bg-slate-100 text-slate-600" }, // CHANGED
}

// CHANGED: Payments tabs + badge
export const patientPaymentTabs: { value: PatientPaymentTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
]

export const patientPaymentHistoryStatusStyles: Record<PatientPaymentHistoryStatus, PatientStatusStyle> = {
  created: { label: "Processing", className: "bg-amber-50 text-amber-700" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700" },
  refunded: { label: "Refunded", className: "bg-sky-50 text-sky-700" },
  failed: { label: "Failed", className: "bg-red-50 text-red-600" },
}

// CHANGED: Reviews tabs + empty form
export const patientReviewTabs: { value: PatientReviewTab; label: string }[] = [
  { value: "write", label: "Write a review" },
  { value: "my", label: "My reviews" },
]

// CHANGED: targetType added
export const emptyReviewFormValues: PatientReviewFormValues = {
  appointmentId: "",
  bloodRequestId: "", // CHANGED
  donorBloodTargetId: "",
  targetType: "doctor",
  rating: 0,
  comment: "",
}

// CHANGED: Doctor / Hospital pills in the Write a Review tab
export const patientReviewTargetTabs: { value: PatientReviewApiTarget; label: string }[] = [
  { value: "doctor", label: "Doctors" },
  { value: "hospital", label: "Hospitals" },
  { value: "bloodBank", label: "Blood banks" }, // CHANGED
  { value: "donor", label: "Donors" },
]

// CHANGED: patient blood request money + timing (same as backend)
export const PATIENT_BLOOD_FEE = 20 // ₹ per provider
export const PATIENT_BLOOD_REFUND = 20 // Full provider fee returned when the provider rejects or expires
export const PATIENT_BLOOD_UNIT_PRICE = 20 // CHANGED: ₹ per unit, once per request (same as backend)
export const PATIENT_BLOOD_REPLY_DAYS = 21 // providers must reply within this
export const PATIENT_BLOOD_POLL_MS = 30 * 1000 // list refresh (no Socket.io)
export const PATIENT_BLOOD_FILE_MAX_MB = 2 // same as backend (Vercel body limit)
export const PATIENT_BLOOD_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"]

// CHANGED: whole request
export const patientBloodRequestStatusStyles: Record<PatientBloodRequestStatus, PatientStatusStyle> = {
  awaitingPayment: { label: "Not paid", className: "bg-slate-100 text-slate-600" },
  waiting: { label: "Waiting for reply", className: "bg-amber-50 text-amber-700" },
  accepted: { label: "Accepted", className: "bg-sky-50 text-sky-700" },
  dispatched: { label: "On the way", className: "bg-indigo-50 text-indigo-700" },
  delivered: { label: "Delivered", className: "bg-emerald-50 text-emerald-700" },
  donated: { label: "Donated", className: "bg-emerald-50 text-emerald-700" },
  closed: { label: "Closed", className: "bg-slate-100 text-slate-600" },
}

export const patientBloodRequestTabs = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "donated", label: "Donated" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
] as const

// CHANGED: one provider row
export const patientBloodTargetStatusStyles: Record<PatientBloodTargetStatus, PatientStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  accepted: { label: "Accepted", className: "bg-sky-50 text-sky-700" },
  dispatched: { label: "On the way", className: "bg-indigo-50 text-indigo-700" },
  delivered: { label: "Delivered", className: "bg-emerald-50 text-emerald-700" },
  donated: { label: "Donated", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
  cancelled: { label: "Cancelled by you", className: "bg-slate-100 text-slate-600" },
  autoCancelled: { label: "Another provider accepted", className: "bg-slate-100 text-slate-600" },
  expired: { label: "No reply", className: "bg-slate-100 text-slate-600" },
}

export const patientRefundStatusLabels: Record<PatientRefundStatus, string> = {
  none: "",
  processing: "refund processing",
  refunded: "refunded",
  failed: "refund failed, please contact support",
}

// CHANGED: step 2 tab pills
export const patientBloodTargetTabs: { value: PatientBloodTargetType; label: string }[] = [
  { value: "hospital", label: "Hospitals" },
  { value: "bloodBank", label: "Blood banks" },
  { value: "donor", label: "Donors" },
]

export const patientBloodTargetLabels: Record<PatientBloodTargetType, string> = {
  hospital: "Hospital",
  bloodBank: "Blood bank",
  donor: "Donor",
}

// CHANGED: progress bar on each card
export const patientBloodProgress: { status: PatientBloodRequestStatus; label: string }[] = [
  { status: "waiting", label: "Requested" },
  { status: "accepted", label: "Accepted" },
  { status: "dispatched", label: "On the way" },
  { status: "delivered", label: "Delivered" },
]

export const patientReviewStatusStyles: Record<PatientReviewStatus, PatientStatusStyle> = {
  pending: { label: "Waiting for admin", className: "bg-amber-50 text-amber-700" },
  approved: { label: "Published", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Not published", className: "bg-red-50 text-red-600" },
}

// CHANGED: 6 backend types
export const patientRecordTypeLabels: Record<PatientRecordType, string> = {
  "lab-report": "Lab report",
  scan: "Scan / X-ray",
  "discharge-summary": "Discharge summary",
  prescription: "Prescription",
  vaccination: "Vaccination",
  other: "Other",
}

// CHANGED: Saved tabs (blood banks come later)
export const patientFavoriteTabs: { value: PatientFavoriteFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "doctor", label: "Doctors" },
  { value: "hospital", label: "Hospitals" },
]

export const patientReviewTargetLabels: Record<PatientReviewTarget, string> = {
  doctor: "Doctor",
  hospital: "Hospital",
  bloodBank: "Blood bank",
  camp: "Camp",
  donor: "Donor",
}

// CHANGED: empty reschedule form (booking values + fixed time slots removed, slots come from the API)
export const emptyRescheduleValues: PatientRescheduleValues = { chamberId: "", date: "", time: "" }

// CHANGED: bloodBankId removed
export const emptyBloodRequestValues: PatientBloodRequestValues = {
  patient: "", hospitalName: "", hospitalCity: "", group: "", component: "whole-blood", units: "1", urgency: "normal", requiredBy: "", note: "",
}

export const emptyBloodFileNames: Record<PatientBloodFileKey, string> = { prescription: "", testReport: "" }

// CHANGED: new fields, fileName removed
export const emptyRecordValues: PatientRecordValues = {
  title: "", recordType: "", recordDate: "", doctorName: "", hospitalName: "", notes: "",
}

export const emptyReviewValues: PatientReviewValues = { optionKey: "", rating: 0, comment: "" }

// ---------- Placeholder data (today = PATIENT_TODAY = 2026-11-26), same for every sample patient until the API ----------

// CHANGED: patientBloodRequests mock DELETED (requests come from the API)

export const patientCampVisits: PatientCampVisit[] = [
  { id: "cv1", campName: "Salt Lake Winter Blood Drive", date: "2026-11-08" },
]

export const patientReviews: PatientReview[] = [
  { id: "pr1", target: "doctor", targetName: "Dr. Leslie Alexander", sourceId: "pa4", rating: 5, comment: "Explained the treatment clearly and the pain was gone in two days.", postedOn: "2026-11-06", status: "approved" },
  { id: "pr2", target: "bloodBank", targetName: "Lifespring Voluntary Blood Bank", sourceId: "pbr3", rating: 4, comment: "Blood was delivered on time for my father's operation.", postedOn: "2026-11-11", status: "pending" },
]
