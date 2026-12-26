import { NavLink } from "react-router-dom"
import type { PatientNavItemProps } from "../../types/interface/patientInterface/PatientDashboard.interface"

// One sidebar link; compact = the small menu on mobile
const PatientNavItem = ({ label, to, icon: Icon, compact = false, badge = 0 }: PatientNavItemProps) => { // CHANGED: badge
  const sizeClass = compact ? "shrink-0 gap-1.5 rounded-md px-3 py-1.5 text-xs" : "gap-3 rounded-lg px-3 py-2.5 text-sm"

  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center font-medium no-underline transition-colors ${sizeClass} ${
          isActive ? "bg-white text-patient-primary-dark shadow-sm" : "text-white/85 hover:bg-white/15 hover:text-white"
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

export default PatientNavItem
