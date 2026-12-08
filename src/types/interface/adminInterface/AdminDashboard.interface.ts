import type { LucideIcon } from "lucide-react"
import type { AdminAccount } from "../../type/adminType/AdminDashboard.type"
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
