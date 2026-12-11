import { ClipboardCheck } from "lucide-react"
import { Link } from "react-router-dom" // CHANGED
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper" // CHANGED
import AdminAvatar from "../../components/admin/AdminAvatar"
import type { AdminTopbarProps } from "../../types/interface/adminInterface/AdminDashboard.interface"

const AdminTopbar = ({ admin, pendingCount }: AdminTopbarProps) => {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-admin-border bg-admin-card px-4 py-3 md:px-8">
      <div>
        <p className="text-sm font-bold text-admin-text">Admin dashboard</p>
        <p className="text-xs text-admin-muted">Seva control panel</p>
      </div>

      <div className="flex items-center gap-4">
        <span className="flex items-center gap-2 rounded-full border border-admin-border px-3 py-1.5 text-xs font-semibold text-admin-text">
          <ClipboardCheck size={16} className="text-admin-primary" />
          {pendingCount} pending
        </span>

        {/* CHANGED: avatar + name open the Profile page */}
        <Link to={adminPath("profile")} className="flex items-center gap-3 no-underline">
          <AdminAvatar name={admin.name} photo={admin.photo} />
          <p className="hidden text-sm font-semibold text-admin-text sm:block">{admin.name}</p>
        </Link>
      </div>
    </header>
  )
}

export default AdminTopbar
