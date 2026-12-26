import { Lock } from "lucide-react"
import { NavLink } from "react-router-dom"
import { BLOOD_BANK_LOCKED_MESSAGE } from "../../../constants/blood/bloodBankConstants/bloodBankVerification.constants"
import type { BloodBankNavItemProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"


// One sidebar link; compact = the small menu on mobile
const BloodBankNavItem = ({ label, to, icon: Icon, locked, compact = false, badge = 0 }: BloodBankNavItemProps) => { // CHANGED: badge
  const sizeClass = compact ? "shrink-0 gap-1.5 rounded-md px-3 py-1.5 text-xs" : "gap-3 rounded-lg px-3 py-2.5 text-sm"

  if (locked) {
    return (
      <span
        aria-disabled="true"
        title={BLOOD_BANK_LOCKED_MESSAGE}
        className={`flex cursor-not-allowed items-center font-medium text-white/45 ${sizeClass}`}
      >
        {!compact && <Icon size={18} />}
        {label}
        <Lock size={compact ? 12 : 14} className="ml-auto" />
      </span>
    )
  }

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center font-medium no-underline transition-colors ${sizeClass} ${
          isActive ? "bg-white text-blood-primary-dark shadow-sm" : "text-white/85 hover:bg-white/15 hover:text-white"
        }`
      }
    >
      {!compact && <Icon size={18} />}
      {label}
      {/* CHANGED: red count, 99+ when big (same as DoctorNavItem) */}
      {badge > 0 && (
        <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </NavLink>
  )
}

export default BloodBankNavItem