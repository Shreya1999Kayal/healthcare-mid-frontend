import type { AdminStatusStyle } from "../../types/type/adminType/AdminDashboard.type"
import type { HospitalDoctorLinkStatus } from "../../types/type/hospitalType/HospitalDoctor.type" // CHANGED
import type { DoctorPaymentStatus } from "../../types/type/doctorType/DoctorAppointments.type" // CHANGED
import type { FollowUpStatus } from "../../types/type/doctorType/DoctorFollowUps.type" // CHANGED
import type { QueueStatus } from "../../types/type/doctorType/DoctorQueue.type" // CHANGED
import type {
  AdminAmbulanceStatus,
  AdminAppointment,
  AdminAppointmentStatus,
  AdminBloodBankTab,
  AdminBloodGroup,
  AdminBloodRequestStatus,
  AdminCampStatus,
  AdminDoctor,
  AdminEmergencyStatus,
  AdminFeedbackStatus,
  AdminFilterOption,
  AdminIcuStatus, // CHANGED
  AdminHospitalTab, // CHANGED
  AdminDoctorTab, // CHANGED: doctor details tabs
  AdminProviderStatus,
  AdminReviewTarget,
  AdminUserRole,
  AdminUserStatus,
} from "../../types/type/adminType/AdminManagement.type"

// Value of the "All ..." option in every select
export const ADMIN_ALL = "all"

// System values (will move to Settings later)
export const ADMIN_LOW_STOCK_UNITS = 5 // below this = low stock

// Table rows and small buttons on management pages
export const adminRowClass = "border-b border-admin-border/60 align-top last:border-0"
export const adminCellClass = "py-3 pr-3"
export const adminViewButtonClass =
  "rounded-md bg-admin-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-admin-primary-dark"
export const adminOutlineButtonClass =
  "rounded-md border border-admin-border px-3 py-1.5 text-xs font-semibold text-admin-text hover:bg-admin-bg"
export const adminDangerButtonClass =
  "rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
export const adminSuccessButtonClass =
  "rounded-md border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"

export const adminBloodGroups: AdminBloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

export const adminBloodBankTabs: { value: AdminBloodBankTab; label: string }[] = [
  { value: "banks", label: "Blood banks" },
  { value: "camps", label: "Camps" },
]

export const adminUserRoleLabels: Record<AdminUserRole, string> = {
  patient: "Patient",
  doctor: "Doctor",
  hospital: "Hospital",
  bloodBank: "Blood bank",
  camp: "Camp organiser",
  donor: "Donor",
}

export const adminReviewTargetLabels: Record<AdminReviewTarget, string> = {
  doctor: "Doctor",
  hospital: "Hospital",
  bloodBank: "Blood bank",
  camp: "Camp",
  donor: "Donor",
}

export const adminUserStatusStyles: Record<AdminUserStatus, AdminStatusStyle> = {
  active: { label: "Active", className: "bg-emerald-50 text-emerald-700" },
  blocked: { label: "Blocked", className: "bg-red-50 text-red-600" },
}

export const adminProviderStatusStyles: Record<AdminProviderStatus, AdminStatusStyle> = {
  active: { label: "Active", className: "bg-emerald-50 text-emerald-700" },
  suspended: { label: "Suspended", className: "bg-slate-100 text-slate-600" },
}

// CHANGED: hospital account badge (true = active)
export const adminHospitalActiveStyles: Record<"active" | "inactive", AdminStatusStyle> = {
  active: { label: "Active", className: "bg-emerald-50 text-emerald-700" },
  inactive: { label: "Inactive", className: "bg-slate-100 text-slate-600" },
}

// CHANGED: rows per page (same as the category sample)
export const adminPageLimits = [5, 10, 15]

export const adminCampStatusStyles: Record<AdminCampStatus, AdminStatusStyle> = {
  today: { label: "Today", className: "bg-amber-50 text-amber-700" }, // CHANGED: new
  upcoming: { label: "Upcoming", className: "bg-sky-50 text-sky-700" },
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600" },
}

export const adminAppointmentStatusStyles: Record<AdminAppointmentStatus, AdminStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmed", className: "bg-admin-primary/15 text-admin-primary" }, // CHANGED: soft/primary-dark was unreadable on dark
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600" },
  "no-show": { label: "No-show", className: "bg-slate-100 text-slate-600" }, // CHANGED
}

export const adminBloodRequestStatusStyles: Record<AdminBloodRequestStatus, AdminStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  accepted: { label: "Accepted", className: "bg-sky-50 text-sky-700" },
  dispatched: { label: "Dispatched", className: "bg-blue-50 text-blue-700" }, // CHANGED: new
  delivered: { label: "Delivered", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
  cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-600" }, // CHANGED: new
  closed: { label: "Closed", className: "bg-slate-100 text-slate-600" }, // CHANGED: new
}

// CHANGED: real statuses (stable/closed removed)
export const adminEmergencyStatusStyles: Record<AdminEmergencyStatus, AdminStatusStyle> = {
  incoming: { label: "Incoming", className: "bg-red-50 text-red-600" },
  arrived: { label: "Arrived", className: "bg-orange-50 text-orange-600" },
  "in-treatment": { label: "In treatment", className: "bg-amber-50 text-amber-700" },
  admitted: { label: "Admitted", className: "bg-blue-50 text-blue-700" },
  discharged: { label: "Discharged", className: "bg-emerald-50 text-emerald-700" },
  transferred: { label: "Transferred", className: "bg-slate-100 text-slate-600" },
}

export const adminAmbulanceStatusStyles: Record<AdminAmbulanceStatus, AdminStatusStyle> = {
  available: { label: "Available", className: "bg-emerald-50 text-emerald-700" },
  "on-duty": { label: "On duty", className: "bg-amber-50 text-amber-700" },
  maintenance: { label: "Maintenance", className: "bg-slate-100 text-slate-600" },
}

// CHANGED: ICU status badge (status comes from the API)
export const adminIcuStatusStyles: Record<AdminIcuStatus, AdminStatusStyle> = {
  ok: { label: "OK", className: "bg-emerald-50 text-emerald-700" },
  critical: { label: "Critical", className: "bg-red-50 text-red-600" },
  none: { label: "No ICU", className: "bg-slate-100 text-slate-600" },
}

export const adminFeedbackStatusStyles: Record<AdminFeedbackStatus, AdminStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  approved: { label: "Published", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
}

export const adminFeedbackTabs: { value: AdminFeedbackStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Published" },
  { value: "rejected", label: "Rejected" },
]

export const adminEligibilityOptions: AdminFilterOption[] = [
  { value: "eligible", label: "Eligible now" },
  { value: "waiting", label: "Waiting (90-day gap)" },
  { value: "notEligible", label: "Not eligible (age or weight)" }, // CHANGED: new
]

// CHANGED: real urgency values (was emergency / normal only)
export const adminRequestTypeOptions: AdminFilterOption[] = [
  { value: "emergency", label: "Emergency" },
  { value: "urgent", label: "Urgent" },
  { value: "normal", label: "Normal" },
]

// CHANGED: new, who sent the request
export const adminRequestSourceOptions: AdminFilterOption[] = [
  { value: "hospital", label: "From hospitals" },
  { value: "patient", label: "From patients" },
]

// ---------- Placeholder data (today = ADMIN_TODAY = 2026-11-26), replace with the API later ----------

export const adminDoctors: AdminDoctor[] = [
  { id: "d2", name: "Dr. Amit Roy", specialisation: "Cardiology", qualification: "MBBS, DM", hospital: "Seva City Hospital", city: "Howrah", phone: "9830012002", experience: 15, appointments: 342, rating: 4.6, reviews: 128, approvedOn: "2026-11-19", status: "active" },
  { id: "d4", name: "Dr. Rakesh Jain", specialisation: "Orthopaedics", qualification: "MBBS, MS", hospital: "Seva City Hospital", city: "Kolkata", phone: "9830012004", experience: 11, appointments: 210, rating: 4.3, reviews: 76, approvedOn: "2026-08-22", status: "active" },
  { id: "d5", name: "Dr. Nisha Verma", specialisation: "Dermatology", qualification: "MBBS, MD", hospital: "Riverside Hospital", city: "Kolkata", phone: "9830012005", experience: 8, appointments: 158, rating: 4.8, reviews: 94, approvedOn: "2026-09-02", status: "active" },
  { id: "d6", name: "Dr. Sourav Pal", specialisation: "Cardiology", qualification: "MBBS, MD", hospital: "Sunrise Clinic", city: "Durgapur", phone: "9830012006", experience: 6, appointments: 64, rating: 3.2, reviews: 21, approvedOn: "2026-10-14", status: "suspended" },
]

// CHANGED: adminBloodBanks + adminCamps mocks removed (Blood banks page uses the API now)

// CHANGED: adminDonors mock removed (Donors page uses the API now)

export const adminAppointments: AdminAppointment[] = [
  { id: "apt1", patient: "Rahul Sen", doctor: "Dr. Amit Roy", hospital: "Seva City Hospital", date: "2026-11-26", time: "10:30 AM", status: "confirmed", cancelledBy: "" }, // CHANGED
  { id: "apt2", patient: "Priya Das", doctor: "Dr. Rakesh Jain", hospital: "Seva City Hospital", date: "2026-11-26", time: "11:00 AM", status: "pending", cancelledBy: "" }, // CHANGED
  { id: "apt3", patient: "Imran Khan", doctor: "Dr. Nisha Verma", hospital: "Riverside Hospital", date: "2026-11-25", time: "4:00 PM", status: "completed", cancelledBy: "" }, // CHANGED
  { id: "apt4", patient: "Tania Dey", doctor: "Dr. Amit Roy", hospital: "Seva City Hospital", date: "2026-11-24", time: "9:30 AM", status: "cancelled", cancelledBy: "patient" }, // CHANGED
  { id: "apt5", patient: "Neha Roy", doctor: "Dr. Sourav Pal", hospital: "Sunrise Clinic", date: "2026-11-28", time: "12:00 PM", status: "pending", cancelledBy: "" }, // CHANGED
  { id: "apt6", patient: "Kabir Sinha", doctor: "Dr. Nisha Verma", hospital: "Riverside Hospital", date: "2026-11-29", time: "3:30 PM", status: "confirmed", cancelledBy: "" }, // CHANGED
]

// CHANGED: adminBloodRequests mock removed (Blood requests page uses the API now)

// CHANGED: adminEmergencyCases mock removed (admin Emergency page uses the API now)

// CHANGED: adminHospitalCapacity + adminAmbulances mocks removed (Beds and ambulances page uses the API now)

// CHANGED: adminFeedback mock removed (Feedback and reviews page uses the API now)

// CHANGED: only doctor + hospital reviews exist in the backend (blood bank / camp later)
// CHANGED: blood bank reviews now exist in the backend (camp reviews come under blood bank)
export const adminReviewTargetOptions: AdminFilterOption[] = [
  { value: "doctor", label: "Doctor" },
  { value: "hospital", label: "Hospital" },
  { value: "bloodBank", label: "Blood bank" }, // CHANGED
  { value: "camp", label: "Camp" },
  { value: "donor", label: "Donor" },
]

// CHANGED: tab pills on the admin hospital details page (like the ward filters)
export const adminHospitalTabs: { value: AdminHospitalTab; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "branches", label: "Branches" },
  { value: "departments", label: "Departments" },
  { value: "doctors", label: "Doctors" },
  { value: "beds", label: "Beds and ICU" },
  { value: "ambulances", label: "Ambulances" },
]

// CHANGED: tabs on the admin doctor details page
export const adminDoctorTabs: { value: AdminDoctorTab; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "appointments", label: "Appointments" },
  { value: "queue", label: "Queue" },
  { value: "consultations", label: "Consultations" },
  { value: "patients", label: "Patients" },
  { value: "prescriptions", label: "Prescriptions" },
  { value: "followUps", label: "Follow-ups" },
  { value: "chambers", label: "Chambers" },
  { value: "schedule", label: "Schedule and slots" },
]

// CHANGED: badges on the Queue and Consultations tabs ("confirmed" = not arrived yet)
export const adminDoctorQueueStyles: Record<QueueStatus | "confirmed", AdminStatusStyle> = {
  waiting: { label: "Waiting", className: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmed", className: "bg-admin-primary/15 text-admin-primary" },
  "checked-in": { label: "Checked in", className: "bg-sky-50 text-sky-700" },
  "in-consultation": { label: "In consultation", className: "bg-orange-50 text-orange-600" },
  done: { label: "Done", className: "bg-emerald-50 text-emerald-700" },
}

// CHANGED: badges on the Follow-ups tab
export const adminDoctorFollowUpStyles: Record<FollowUpStatus, AdminStatusStyle> = {
  due: { label: "Due", className: "bg-amber-50 text-amber-700" },
  reminded: { label: "Reminded", className: "bg-sky-50 text-sky-700" },
  done: { label: "Done", className: "bg-emerald-50 text-emerald-700" },
}

// CHANGED: payment badge on the Appointments tab
export const adminDoctorPaymentStyles: Record<DoctorPaymentStatus, AdminStatusStyle> = {
  unpaid: { label: "Unpaid", className: "bg-slate-100 text-slate-600" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700" },
  refunded: { label: "Refunded", className: "bg-red-50 text-red-600" },
}

// CHANGED: badge on the hospital Doctors tab
export const adminHospitalDoctorStatusStyles: Record<HospitalDoctorLinkStatus, AdminStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  approved: { label: "Approved", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-600" },
}
