import {
  Ambulance,
  BadgeCheck,
  BedDouble,
  Bell,
  Building2,
  CalendarCheck,
  ClipboardList, // CHANGED: Patient records
  Droplet,
  GitBranch,
  Layers,
  LayoutDashboard,
  Settings,
  Siren,
  Star,
  Stethoscope,
  TrendingUp,
  UserCog,
} from "lucide-react"

import type {
  AmbulanceStatus,
  HospitalAppointmentStatus,
  HospitalNavLink,
  HospitalStatusStyle,
} from "../../types/type/hospitalType/HospitalDashboard.type"

// Start of every hospital dashboard URL
export const HOSPITAL_BASE_PATH = "/hospitalDashboard"

// CHANGED: real today's date "2026-12-09" (was the mock "2026-11-21"; forms + helpers still use this name)
const today = new Date()
export const HOSPITAL_TODAY = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`

// Card used on every hospital page
export const hospitalCardClass =
  "rounded-2xl border border-hospital-border bg-white p-5 shadow-sm shadow-hospital-navy/10"

// Input / select used on hospital pages
export const hospitalFieldClass =
  "rounded-md border border-hospital-border bg-white px-3 py-2 text-sm text-hospital-navy outline-none focus:border-hospital-primary"

export const hospitalNavLinks: HospitalNavLink[] = [
  { label: "Dashboard", section: "dashboard", icon: LayoutDashboard },
  { label: "Verification", section: "verification", icon: BadgeCheck },
  { label: "Hospital profile", section: "profile", icon: Building2 },
  { label: "Branches", section: "branches", icon: GitBranch },
  { label: "Departments", section: "departments", icon: Layers },
  { label: "Doctors", section: "doctors", icon: Stethoscope },
  { label: "Beds and ICU", section: "beds", icon: BedDouble },
  { label: "Ambulances", section: "ambulances", icon: Ambulance },
  { label: "Appointments", section: "appointments", icon: CalendarCheck },
  { label: "Blood management", section: "blood", icon: Droplet },
  { label: "Emergency", section: "emergency", icon: Siren },
  { label: "Patient records", section: "patient-records", icon: ClipboardList }, // CHANGED
  { label: "Staff and permissions", section: "staff", icon: UserCog },
  { label: "Reports and analytics", section: "reports", icon: TrendingUp },
  { label: "Reviews", section: "reviews", icon: Star },
  { label: "Notifications", section: "notifications", icon: Bell },
  { label: "Settings", section: "settings", icon: Settings },
]

// CHANGED: mock hospitalBeds / hospitalAmbulances / hospitalTodayAppointments removed (Dashboard uses the API)

// CHANGED: hospitalNotifications mock removed (hospital Notifications come from the API now)

export const ambulanceStatusStyles: Record<AmbulanceStatus, HospitalStatusStyle> = {
  available: { label: "Available", className: "bg-emerald-50 text-emerald-700" },
  "on-duty": { label: "On duty", className: "bg-amber-50 text-amber-700" },
  maintenance: { label: "Maintenance", className: "bg-slate-100 text-slate-600" },
}

export const hospitalAppointmentStatusStyles: Record<HospitalAppointmentStatus, HospitalStatusStyle> = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmed", className: "bg-hospital-bg-soft text-hospital-primary-dark" },
  "checked-in": { label: "Checked in", className: "bg-sky-50 text-sky-700" },
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-600" },
  "no-show": { label: "No-show", className: "bg-slate-100 text-slate-600" }, // CHANGED
}