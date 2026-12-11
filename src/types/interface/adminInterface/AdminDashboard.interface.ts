import type { ReactNode } from "react" // CHANGED: chart card children
import type { LucideIcon } from "lucide-react"
import type {
  AdminAccount,
  AdminBarDataset, // CHANGED
  AdminChangePasswordRequest,
  AdminDashboardCharts, // CHANGED
  AdminDashboardStats, // CHANGED
  AdminProfile,
} from "../../type/adminType/AdminDashboard.type"
import type { AdminApplication, AdminReviewDecision } from "../../type/adminType/AdminVerification.type"

// What AdminLayout gives every admin page
export interface AdminOutletContext {
  admin: AdminAccount
  applications: AdminApplication[]
  // true = saved on the backend
  onReview: (applicantId: string, decision: AdminReviewDecision, remarks: string) => Promise<boolean>
}

export interface AdminSidebarProps {
  admin: AdminAccount
  applications: AdminApplication[]
}

export interface AdminTopbarProps {
  admin: AdminAccount
  pendingCount: number
}

export interface AdminNavItemProps {
  label: string
  to: string
  icon: LucideIcon
  badge?: number
  compact?: boolean
}

export interface AdminAvatarProps {
  name: string
  photo?: string // CHANGED: show the photo when set
  className?: string
}

export interface AdminSummaryCardProps {
  label: string
  value: string | number
  hint: string
  icon: LucideIcon
}

// Redux state for admin.slice (verification only now)
export interface AdminState {
  applications: AdminApplication[]
  isLoading: boolean
  isError: string | null
}

// CHANGED: Redux state for adminProfile.slice (form values here, no useState)
export interface AdminProfileState {
  profile: AdminProfile | null
  nameInput: string
  passwordForm: AdminChangePasswordRequest
  passwordError: string
  isLoading: boolean
  isSaving: boolean
  isError: string | null
}

// CHANGED: Redux state for adminDashboard.slice
export interface AdminDashboardState {
  stats: AdminDashboardStats
  charts: AdminDashboardCharts
  isLoading: boolean
  error: string | null
}

// CHANGED: chart components
export interface AdminChartCardProps {
  title: string
  children: ReactNode
}

export interface AdminLineChartProps {
  labels: string[]
  data: number[]
  label: string
  color: string
}

export interface AdminBarChartProps {
  labels: string[]
  datasets: AdminBarDataset[]
  prefix?: string // "₹" for revenue
}

export interface AdminDoughnutChartProps {
  labels: string[]
  data: number[]
}
