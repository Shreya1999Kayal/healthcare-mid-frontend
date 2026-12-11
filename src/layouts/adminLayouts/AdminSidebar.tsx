import { ChevronRight, LogOut, ShieldCheck, UserCog } from "lucide-react" // CHANGED: + UserCog (ChevronDown removed earlier, arrow rotates now)
import { Link, useLocation } from "react-router-dom" // CHANGED: + useLocation
import AdminAvatar from "../../components/admin/AdminAvatar"
import AdminNavItem from "../../components/admin/AdminNavItem"
import {
  ADMIN_VERIFICATION_SECTION,
  adminDashboardLink, // CHANGED
  adminNavLinks,
  adminVerificationLinks,
  adminVerificationRoles,
  verificationGroupIcon as VerificationIcon,
} from "../../constants/adminConstants/adminDashboard.constants" // CHANGED
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper"
import { countPendingForLink } from "../../services/helper/adminHelper/adminVerification.helper"
import type { AdminSidebarProps } from "../../types/interface/adminInterface/AdminDashboard.interface"
import { useLogout } from "../../hooks/useLogout"

const AdminSidebar = ({ admin, applications }: AdminSidebarProps) => {
  const logout = useLogout()
  const { pathname } = useLocation() // CHANGED

  // CHANGED: group is open while a verification page is open (no useState)
  const isVerificationOpen = pathname.startsWith(adminPath(ADMIN_VERIFICATION_SECTION))
  const totalPending = countPendingForLink(applications, adminVerificationRoles)

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-admin-border bg-admin-navy text-white lg:flex"> {/* CHANGED: was the primary gradient */}
      <Link to="/" className="flex items-center gap-2 px-6 py-5 text-white no-underline">
        <ShieldCheck size={26} className="text-admin-primary" /> {/* CHANGED: was text-admin-bg-soft */}
        <span className="text-xl font-extrabold">Seva</span>
        <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">Admin</span>
      </Link>

      <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl bg-white/15 p-3">
        <AdminAvatar name={admin.name} photo={admin.photo} className="h-11 w-11" /> {/* CHANGED: + photo */}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{admin.name}</p>
          <p className="truncate text-xs text-white/75">{admin.email}</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
        {/* CHANGED: Dashboard is the first item */}
        <AdminNavItem
          label={adminDashboardLink.label}
          icon={adminDashboardLink.icon}
          to={adminPath(adminDashboardLink.section)}
        />

        {/* CHANGED: <details> opens/closes on click by itself (no useState).
            open = starts open when a verification page is open */}
        <details open={isVerificationOpen} className="group">
          <summary
            className={`flex cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors [&::-webkit-details-marker]:hidden ${
              isVerificationOpen ? "bg-white/15 text-white" : "text-white/85 hover:bg-white/15 hover:text-white"
            }`}
          >
            <VerificationIcon size={18} />
            Verification
            {/* CHANGED: badge text was admin-navy, which row 1 made light; dark text on orange */}
            {totalPending > 0 && (
              <span className="ml-auto rounded-full bg-admin-warning px-2 py-0.5 text-[11px] font-bold text-admin-bg">
                {totalPending}
              </span>
            )}
            {/* CHANGED: arrow turns down when open (group-open = <details> is open) */}
            <ChevronRight
              size={16}
              className={`transition-transform group-open:rotate-90 ${totalPending > 0 ? "" : "ml-auto"}`}
            />
          </summary>

          {/* CHANGED: roles under Verification, each with its own pending badge */}
          <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-white/20 pl-2">
            {adminVerificationLinks.map(({ label, section, icon, roles }) => (
              <AdminNavItem
                key={section}
                label={label}
                icon={icon}
                to={adminPath(section)}
                badge={countPendingForLink(applications, roles)}
              />
            ))}
          </div>
        </details>

        {adminNavLinks.map(({ label, section, icon, roles }) => (
          <AdminNavItem
            key={section}
            label={label}
            icon={icon}
            to={adminPath(section)}
            badge={countPendingForLink(applications, roles)}
          />
        ))}
      </nav>

      <div className="flex flex-col gap-1 border-t border-white/20 p-3">
        {/* CHANGED: Profile link above Back to website */}
        <Link
          to={adminPath("profile")}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/85 no-underline hover:bg-white/15 hover:text-white"
        >
          <UserCog size={18} /> Profile
        </Link>
        <Link to="/" className="rounded-lg px-3 py-2.5 text-sm text-white/85 no-underline hover:bg-white/15 hover:text-white">
          Back to website
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/85 hover:bg-white/15 hover:text-white text-left"
        >
          <LogOut size={18} /> Log out
        </button>
      </div>
    </aside>
  )
}

export default AdminSidebar
