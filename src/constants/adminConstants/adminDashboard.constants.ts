import {
  BedDouble,
  Building2,
  CalendarCheck,
  Droplet,
  Droplets,
  Heart,
  HeartHandshake,
  Hospital,
  IndianRupee, // CHANGED: admin earnings card
  LayoutDashboard, // CHANGED: Dashboard link
  MessageSquare,
  ShieldCheck, // CHANGED: Verification group icon
  Siren,
  Stethoscope,
  Syringe,
  Tent, // CHANGED: camp link icon
  UserRound,
  Users,
  Wallet, // CHANGED: total collected card
} from "lucide-react"
import type {
  AdminDashboardCharts,
  AdminDashboardStats,
  AdminNavLink,
  AdminStatCard,
} from "../../types/type/adminType/AdminDashboard.type" // CHANGED
import type { AdminApplicantRole } from "../../types/type/adminType/AdminVerification.type" // CHANGED

// Start of every admin dashboard URL
export const ADMIN_BASE_PATH = "/adminDashboard"

// Placeholder "today" that matches the sample data. Replace when data comes from the API.
export const ADMIN_TODAY = "2026-11-26"

// CHANGED: dark card, the navy shadow is invisible on dark so it uses black
export const adminCardClass = "rounded-2xl border border-admin-border bg-admin-card p-5 shadow-sm shadow-black/30"

// CHANGED: chart card now uses the same card colour as the other cards
export const adminChartCardClass = "rounded-2xl border border-admin-border bg-admin-card p-5 shadow-sm shadow-black/30"

// CHANGED: input is a little lighter than the card it sits on
export const adminFieldClass =
  "rounded-md border border-admin-border bg-admin-bg-soft px-3 py-2 text-sm text-admin-text outline-none placeholder:text-admin-muted focus:border-admin-primary"

// Only the built sections for now; add the management pages here as they are built
// CHANGED: verification group in the sidebar; the header opens the first role
export const ADMIN_VERIFICATION_SECTION = "verification"
export const verificationGroupIcon = ShieldCheck

// CHANGED: every role that admin verifies (parent badge = pending of all of them)
export const adminVerificationRoles: AdminApplicantRole[] = ["doctor", "hospital", "bloodBank", "camp", "donor"]

// CHANGED: children of the Verification group -> /adminDashboard/verification/<role>
// CHANGED: labels say "applications" so they don't look like the management links
export const adminVerificationLinks: AdminNavLink[] = [
  { label: "Doctor applications", section: "verification/doctor", icon: Stethoscope, roles: ["doctor"] },
  { label: "Hospital applications", section: "verification/hospital", icon: Building2, roles: ["hospital"] },
  { label: "Blood bank applications", section: "verification/bloodBank", icon: Droplet, roles: ["bloodBank"] },
  { label: "Camp applications", section: "verification/camp", icon: Tent, roles: ["camp"] },
  { label: "Donor applications", section: "verification/donor", icon: HeartHandshake, roles: ["donor"] },
]

// CHANGED: verification links moved to adminVerificationLinks
export const adminNavLinks: AdminNavLink[] = [
  // Management
  { label: "Users", section: "users", icon: Users },
  { label: "Doctors", section: "doctors", icon: UserRound },
  { label: "Hospitals", section: "hospitals", icon: Hospital },
  { label: "Blood banks", section: "bloodBanks", icon: Droplets },
  { label: "Donors", section: "donors", icon: Heart },
  { label: "Appointments", section: "appointments", icon: CalendarCheck },
  { label: "Blood requests", section: "bloodRequests", icon: Syringe },
  { label: "Emergency", section: "emergency", icon: Siren },
  { label: "Beds and ambulances", section: "bedsAmbulances", icon: BedDouble },
  { label: "Feedback and reviews", section: "feedback", icon: MessageSquare },
]

// CHANGED: first item in the sidebar -> /adminDashboard/dashboard
export const adminDashboardLink: AdminNavLink = { label: "Dashboard", section: "dashboard", icon: LayoutDashboard }

// CHANGED: before the API answers
export const emptyAdminDashboardStats: AdminDashboardStats = {
  totalUsers: 0,
  patients: 0,
  doctors: 0,
  hospitals: 0,
  bloodBanks: 0,
  camps: 0,
  donors: 0,
  pendingVerifications: 0,
  todayAppointments: 0,
  activeEmergencies: 0,
  totalRevenue: 0,
  adminEarnings: 0,
}

export const emptyAdminDashboardCharts: AdminDashboardCharts = {
  appointmentsByMonth: { labels: [], data: [] },
  revenueByMonth: { labels: [], data: [], collected: [] },
  registrationsByMonth: { labels: [], data: [] },
  usersByRole: { labels: [], data: [] },
  verificationStatus: { labels: [], pending: [], approved: [], rejected: [] },
  appointmentStatus: { labels: [], data: [] },
  bloodStock: { labels: [], data: [] },
}

// CHANGED: summary cards on the Dashboard (key = field in stats)
export const adminStatCards: AdminStatCard[] = [
  { label: "Total users", key: "totalUsers", icon: Users, hint: "All roles, admin not counted" },
  { label: "Patients", key: "patients", icon: UserRound, hint: "Registered patients" },
  { label: "Doctors", key: "doctors", icon: Stethoscope, hint: "Registered doctors" },
  { label: "Hospitals", key: "hospitals", icon: Hospital, hint: "Registered hospitals" },
  { label: "Blood banks", key: "bloodBanks", icon: Droplets, hint: "Registered blood banks" },
  { label: "Camps", key: "camps", icon: Tent, hint: "Camp organisers" },
  { label: "Donors", key: "donors", icon: HeartHandshake, hint: "Registered donors" },
  { label: "Pending verifications", key: "pendingVerifications", icon: ShieldCheck, hint: "Waiting for your review" },
  { label: "Today's appointments", key: "todayAppointments", icon: CalendarCheck, hint: "Booked for today" },
  { label: "Active emergencies", key: "activeEmergencies", icon: Siren, hint: "Incoming, arrived, in treatment" },
  { label: "Total collected", key: "totalRevenue", icon: Wallet, hint: "All paid appointments", isMoney: true },
  { label: "Admin earnings", key: "adminEarnings", icon: IndianRupee, hint: "Your commission", isMoney: true },
]
