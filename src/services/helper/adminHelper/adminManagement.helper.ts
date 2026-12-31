import {
  ADMIN_ALL,
  ADMIN_LOW_STOCK_UNITS,
  adminBloodGroups,
} from "../../../constants/adminConstants/adminManagement.constants"
import type { AdminStatusStyle } from "../../../types/type/adminType/AdminDashboard.type"
import type {
  AdminBloodStock,
  AdminFilterOption,
} from "../../../types/type/adminType/AdminManagement.type"
// CHANGED
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type { AdminAmbulance, AdminAppointment, AdminAppointmentStats, AdminBedAmbulanceSummary, AdminBloodBank, AdminBloodBankStats, AdminBloodRequest, AdminBloodRequestStats, AdminCamp, AdminDoctorRow, AdminDoctorStats, AdminDonor, AdminDonorStats, AdminEmergencyCase, AdminEmergencyStats, AdminFeedback, AdminFeedbackStats, AdminHospital, AdminHospitalCapacity, AdminPagination, AdminUser, AdminUserStats, ApiAdminHospital } from "../../../types/type/adminType/AdminManagement.type"

// Search box: true when the box is empty or any value contains the text
export const matchesSearch = (search: string, values: string[]) => {
  const text = search.trim().toLowerCase()
  return !text || values.some((value) => value.toLowerCase().includes(text))
}

// Select: "all" matches everything
export const matchesOption = (selected: string, value: string) => selected === ADMIN_ALL || selected === value

// { active: { label: "Active" } } -> [{ value: "active", label: "Active" }]
export const styleOptions = (styles: Record<string, AdminStatusStyle>): AdminFilterOption[] =>
  Object.entries(styles).map(([value, style]) => ({ value, label: style.label }))

// { doctor: "Doctor" } -> [{ value: "doctor", label: "Doctor" }]
export const labelOptions = (labels: Record<string, string>): AdminFilterOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

// ["Kolkata", "Howrah", "Kolkata"] -> Howrah, Kolkata (no repeats, A to Z)
export const listOptions = (values: string[]): AdminFilterOption[] =>
  values
    .filter((value, index) => values.indexOf(value) === index)
    .sort()
    .map((value) => ({ value, label: value }))

// ("2026-08-01", 90) -> "2026-10-30"
export const addDays = (iso: string, days: number) => {
  const date = new Date(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

// Blood groups below the low-stock limit
export const getLowStockGroups = (stock: AdminBloodStock) =>
  adminBloodGroups.filter((group) => stock[group] < ADMIN_LOW_STOCK_UNITS)

export const getTotalUnits = (stock: AdminBloodStock) =>
  adminBloodGroups.reduce((total, group) => total + stock[group], 0)

// (34, 120) -> 28
export const getPercent = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 100))

// 4.56 -> "4.6"
export const formatRating = (rating: number) => rating.toFixed(1)

// CHANGED: backend hospital -> AdminHospital ("2026-11-30T..." -> "2026-11-30")
export const fromApiHospital = (data: ApiAdminHospital): AdminHospital => ({
  ...data,
  approvedOn: data.approvedOn ? data.approvedOn.slice(0, 10) : "",
})

// CHANGED: reads data.hospitals + data.pagination from the list reply
export const getHospitalsFromResponse = (response: ApiResponse) => {
  const data = response.data as { hospitals: ApiAdminHospital[]; pagination: AdminPagination }
  return { hospitals: data.hospitals.map(fromApiHospital), pagination: data.pagination }
}

// CHANGED: reads the doctor list reply
export const getDoctorsFromResponse = (response: ApiResponse) => {
  const data = response.data as {
    doctors: AdminDoctorRow[]
    stats: AdminDoctorStats
    specialisations: string[]
    pagination: AdminPagination
  }
  return data
}

// CHANGED: reads the users list reply ("2026-11-30T..." -> "2026-11-30")
export const getUsersFromResponse = (response: ApiResponse) => {
  const data = response.data as { users: AdminUser[]; stats: AdminUserStats; pagination: AdminPagination }
  return {
    users: data.users.map((user) => ({ ...user, joinedOn: user.joinedOn.slice(0, 10) })),
    stats: data.stats,
    pagination: data.pagination,
  }
}

// CHANGED: reads the appointments list reply
export const getAppointmentsFromResponse = (response: ApiResponse) => {
  const data = response.data as {
    appointments: AdminAppointment[]
    stats: AdminAppointmentStats
    doctorOptions: AdminFilterOption[]
    hospitalOptions: AdminFilterOption[]
    pagination: AdminPagination
  }
  return data
}

// CHANGED: reads the emergency list reply
export const getEmergencyCasesFromResponse = (response: ApiResponse) => {
  const data = response.data as {
    cases: AdminEmergencyCase[]
    stats: AdminEmergencyStats
    hospitalOptions: AdminFilterOption[]
    pagination: AdminPagination
  }
  return data
}

// CHANGED: "2026-12-08T19:10:00Z" -> "9 Dec, 12:40 am"
export const formatReportedAt = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })

// CHANGED: reads the beds + ambulances reply
export const getBedsAmbulancesFromResponse = (response: ApiResponse) => {
  const data = response.data as {
    summary: AdminBedAmbulanceSummary
    beds: AdminHospitalCapacity[]
    ambulances: AdminAmbulance[]
    hospitalOptions: AdminFilterOption[]
  }
  return data
}

// CHANGED: reads the reviews reply
export const getFeedbacksFromResponse = (response: ApiResponse) => {
  const data = response.data as {
    feedbacks: AdminFeedback[]
    stats: AdminFeedbackStats
  }
  return data
}

// CHANGED: reads the blood banks reply
export const getBloodBanksFromResponse = (response: ApiResponse) => {
  const data = response.data as { banks: AdminBloodBank[]; stats: AdminBloodBankStats; pagination: AdminPagination }
  return data
}

// CHANGED: reads the camps reply
export const getCampsFromResponse = (response: ApiResponse) => {
  const data = response.data as { camps: AdminCamp[]; pagination: AdminPagination }
  return data
}

// CHANGED: reads the donors reply
export const getDonorsFromResponse = (response: ApiResponse) => {
  const data = response.data as { donors: AdminDonor[]; stats: AdminDonorStats; pagination: AdminPagination }
  return data
}

// CHANGED: reads the blood requests reply
export const getBloodRequestsFromResponse = (response: ApiResponse) => {
  const data = response.data as {
    requests: AdminBloodRequest[]
    stats: AdminBloodRequestStats
    pagination: AdminPagination
  }
  return data
}
