import type { ChangeEvent, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import type { BloodGroup, BloodStock } from "../../../type/public/Blood.type"
import type { BloodBankNavLink, BloodBankNotification, BloodBankNotificationFilter, BloodBankStatusStyle } from "../../../type/blood/bloodBankType/BloodBankDashboard.type" // CHANGED: + BloodBankNotificationFilter
import type { BloodBankRequest } from "../../../type/blood/bloodBankType/BloodBankRequest.type"
import type { BloodBankPatientRequest } from "../../../type/blood/bloodBankType/BloodBankRequest.type" // CHANGED
import type {
  BloodBankAccount,
  BloodBankDocuments,
  BloodBankField,
  BloodBankVerificationValues,
  VerificationStatus,
} from "../../../type/blood/bloodBankType/BloodBankVerification.type"

export interface BloodBankOutletContext {
  bank: BloodBankAccount // current blood bank (from :id) with the live verification
  notifications: BloodBankNotification[]
  stock: BloodStock
  requests: BloodBankRequest[]
  lowStockLimit: number
  onMarkRead: (notificationId: string) => void
  onMarkAllRead: () => void
  onSubmitVerification: (details: BloodBankVerificationValues, documents: BloodBankDocuments) => Promise<boolean> // CHANGED: API call, true = sent
  onUpdateStock: (group: BloodGroup, units: number) => void
  onAcceptRequest: (requestId: string) => Promise<boolean> // CHANGED: API, true = saved
  onRejectRequest: (requestId: string, reason: string) => Promise<boolean> // CHANGED
  onDeliverRequest: (requestId: string) => Promise<boolean> // CHANGED
  onChangeLowStockLimit: (limit: number) => void
  patientRequests: BloodBankPatientRequest[] // CHANGED: requests from patients
  onAcceptPatientRequest: (id: string) => Promise<boolean> // CHANGED
  onRejectPatientRequest: (id: string, reason: string) => Promise<boolean> // CHANGED
  onDispatchPatientRequest: (id: string) => Promise<boolean> // CHANGED
  onDeliverPatientRequest: (id: string) => Promise<boolean> // CHANGED
  onCancelRequest: (requestId: string, reason: string) => Promise<boolean> // CHANGED: cancel after accepting
  onCancelPatientRequest: (id: string, reason: string) => Promise<boolean> // CHANGED: cancel after accepting
}

export interface BloodBankAvatarProps {
  name: string
  photoUrl?: string // CHANGED: shows the photo when there is one
  className?: string
}

export interface BloodBankSidebarProps {
  bank: BloodBankAccount
  navLinks: BloodBankNavLink[]
  unread: number // CHANGED: badge on the Notifications link
}

export interface BloodBankTopbarProps {
  bank: BloodBankAccount
  unread: number
}

export interface BloodBankNavItemProps {
  label: string
  to: string
  icon: LucideIcon
  locked: boolean
  compact?: boolean
  badge?: number // CHANGED: unread count (only for Notifications)
}

export interface BloodBankSummaryCardProps {
  label: string
  value: string | number
  hint: string
  icon: LucideIcon
}

export interface BloodBankBadgeProps {
  style: BloodBankStatusStyle
}

export interface BloodBankFormFieldProps {
  label: string
  required?: boolean
  className?: string
  children: ReactNode
}

export interface BloodBankFieldInputProps<T extends string> {
  field: BloodBankField<T>
  value: string
  error?: string
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void
}

export interface BloodBankFilterOption<T extends string> {
  value: T
  label: string
  count?: number
}

export interface BloodBankFilterTabsProps<T extends string> {
  options: BloodBankFilterOption<T>[]
  value: T
  onChange: (value: T) => void
}

export interface BloodBankEmptyStateProps {
  title: string
  message: string
}

export interface BloodBankLockedSectionProps {
  bankId: string
  status: VerificationStatus
}

export interface BloodBankNotificationItemProps {
  notification: BloodBankNotification
  bankId: string
  onMarkRead: (notificationId: string) => void
}

export interface BloodBankRecentNotificationsProps {
  notifications: BloodBankNotification[]
  bankId: string
}

// CHANGED: Notifications state in Redux (no useState)
export interface BloodBankNotificationState {
  notifications: BloodBankNotification[]
  unreadCount: number // bell badge
  filter: BloodBankNotificationFilter // CHANGED: tab filter (was useState in the page)
  isLoading: boolean
  isError: string | null
}
