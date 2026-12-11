import type { LucideIcon } from "lucide-react"
import type { AdminApplicantRole } from "./AdminVerification.type"

export type AdminNavLink = {
  label: string
  section: string // URL part: /adminDashboard/<section>/:id
  icon: LucideIcon
  roles?: AdminApplicantRole[] // pending applications of these roles show as a badge
}

export type AdminStatusStyle = {
  label: string
  className: string
}

// Admin account (placeholder until login is built)
export type AdminAccount = {
  id: string
  name: string
  email: string
  photo: string // CHANGED: "" = show initials
}

// CHANGED: same shape as getProfileData in the backend
export type AdminProfile = {
  name: string
  email: string
  phone: string
  photo: string
}

// CHANGED: PUT /admin/profile/password body
export type AdminChangePasswordRequest = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

// CHANGED: one typed password field
export type AdminPasswordFieldPayload = {
  name: keyof AdminChangePasswordRequest
  value: string
}

// CHANGED: admin Dashboard numbers (same names as the backend stats)
export type AdminDashboardStats = {
  totalUsers: number
  patients: number
  doctors: number
  hospitals: number
  bloodBanks: number
  camps: number
  donors: number
  pendingVerifications: number
  todayAppointments: number
  activeEmergencies: number
  totalRevenue: number
  adminEarnings: number
}

// CHANGED: one chart from the API
export type AdminChartSeries = {
  labels: string[]
  data: number[]
}

// CHANGED: revenue has a second bar (total collected)
export type AdminRevenueSeries = AdminChartSeries & {
  collected: number[]
}

// CHANGED: verification chart has 3 bars per role
export type AdminVerificationSeries = {
  labels: string[]
  pending: number[]
  approved: number[]
  rejected: number[]
}

export type AdminDashboardCharts = {
  appointmentsByMonth: AdminChartSeries
  revenueByMonth: AdminRevenueSeries
  registrationsByMonth: AdminChartSeries
  usersByRole: AdminChartSeries
  verificationStatus: AdminVerificationSeries
  appointmentStatus: AdminChartSeries
  bloodStock: AdminChartSeries
}

// CHANGED: GET /admin/dashboard data
export type AdminDashboardData = {
  stats: AdminDashboardStats
  charts: AdminDashboardCharts
}

// CHANGED: one summary card on the Dashboard
export type AdminStatCard = {
  label: string
  key: keyof AdminDashboardStats
  icon: LucideIcon
  hint: string
  isMoney?: boolean // true = show with ₹
}

// CHANGED: one bar set in AdminBarChart
export type AdminBarDataset = {
  label: string
  data: number[]
  color: string
}
