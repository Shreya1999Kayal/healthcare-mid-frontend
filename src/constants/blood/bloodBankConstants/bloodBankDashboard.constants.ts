import { BadgeCheck, Bell, Building2, ClipboardList, Droplet, LayoutDashboard, PackageCheck, Settings, Star, Tent, TrendingUp, Users } from "lucide-react" // CHANGED: + PackageCheck
import type { BloodBankNavLink, BloodBankRole } from "../../../types/type/blood/bloodBankType/BloodBankDashboard.type"

// Start of every blood donation dashboard URL
export const BLOOD_BANK_BASE_PATH = "/bloodDonationDashboard"

// Card used on every blood bank page
export const bloodBankCardClass =
  "rounded-2xl border border-blood-border bg-white p-5 shadow-sm shadow-blood-navy/10"

// Input / select used on blood bank pages
export const bloodBankFieldClass =
  "rounded-md border border-blood-border bg-white px-3 py-2 text-sm text-blood-navy outline-none focus:border-blood-primary"

export const primaryButtonClass =
  "rounded-md bg-blood-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-primary-dark disabled:cursor-not-allowed disabled:opacity-40"

export const outlineButtonClass =
  "rounded-md border border-blood-border bg-white px-5 py-2.5 text-sm font-semibold text-blood-navy hover:bg-blood-bg"

export const roleLabels: Record<BloodBankRole, string> = {
  bloodBank: "Blood bank",
  bloodCamp: "Blood camp",
}

const bothRoles: BloodBankRole[] = ["bloodBank", "bloodCamp"]

// roles = who sees the link (same idea as the admin-only Category link)
export const bloodBankNavLinks: BloodBankNavLink[] = [
  { label: "Dashboard", section: "dashboard", icon: LayoutDashboard, roles: bothRoles },
  { label: "Verification", section: "verification", icon: BadgeCheck, roles: bothRoles },
  { label: "Profile", section: "profile", icon: Building2, roles: ["bloodBank"] }, // CHANGED: blood bank only
  { label: "Profile", section: "campProfile", icon: Building2, roles: ["bloodCamp"] }, // CHANGED: camp's own profile page
  { label: "Blood inventory", section: "inventory", icon: Droplet, roles: ["bloodBank"] }, // CHANGED: camp has no inventory
  { label: "Blood requests", section: "requests", icon: ClipboardList, roles: ["bloodBank"] }, // CHANGED: camp role doesn't see Blood requests
  // Step 2 (camp role only):
  { label: "Donation camps", section: "camps", icon: Tent, roles: ["bloodCamp"] },
  { label: "Donors", section: "donors", icon: Users, roles: ["bloodCamp"] },
  { label: "Collections", section: "collections", icon: PackageCheck, roles: ["bloodCamp"] }, // CHANGED: units saved per camp, handed over to bank
  { label: "Reviews", section: "reviews", icon: Star, roles: bothRoles },
  { label: "Reports", section: "reports", icon: TrendingUp, roles: ["bloodBank"] }, // CHANGED: blood bank only
  { label: "Reports", section: "campReports", icon: TrendingUp, roles: ["bloodCamp"] }, // CHANGED: camp's own reports page
  { label: "Notifications", section: "notifications", icon: Bell, roles: bothRoles },
  { label: "Settings", section: "settings", icon: Settings, roles: ["bloodBank"] }, // CHANGED: blood bank only (has Low-stock limit)
  { label: "Settings", section: "campSettings", icon: Settings, roles: ["bloodCamp"] },
]

