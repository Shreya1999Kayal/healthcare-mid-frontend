import { useEffect } from "react" // CHANGED: useState removed (data is in Redux now)
import { Outlet, useLocation } from "react-router-dom"
import { toast } from "sonner" // CHANGED

import AdminSidebar from "./AdminSidebar"
import AdminTopbar from "./AdminTopbar"
import AdminNavItem from "../../components/admin/AdminNavItem"
import { adminNavLinks } from "../../constants/adminConstants/adminDashboard.constants" // CHANGED: no adminAccount / ADMIN_TODAY
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper"
import { countPendingForLink } from "../../services/helper/adminHelper/adminVerification.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { getApplicationsThunk, reviewApplicationThunk } from "../../store/slice/admin.slice" // CHANGED
import type { AdminOutletContext } from "../../types/interface/adminInterface/AdminDashboard.interface"
import type { AdminAccount } from "../../types/type/adminType/AdminDashboard.type"
import type { AdminReviewDecision } from "../../types/type/adminType/AdminVerification.type"

const AdminLayout = () => {
  const { pathname } = useLocation()
  const dispatch = useAppDispatch() // CHANGED
  const { user } = useAppSelector((state) => state.auth) // CHANGED: the logged in admin
  const { applications, isError } = useAppSelector((state) => state.admin) // CHANGED: from the API, not mock data

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // CHANGED: load the real applications once (sidebar badges + verification pages use them)
  useEffect(() => {
    dispatch(getApplicationsThunk())
  }, [dispatch])

  // CHANGED: admin details from login instead of the placeholder account
  const admin: AdminAccount = {
    id: user?.id ?? "",
    name: user?.name ?? "Admin",
    email: user?.email ?? "",
  }

  // CHANGED: saves on the backend; true = saved
  const reviewApplication = async (applicantId: string, decision: AdminReviewDecision, remarks: string) => {
    const response = await dispatch(reviewApplicationThunk({ applicantId, decision, remarks }))

    if (reviewApplicationThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      return true
    }
    toast.error(response.payload?.message ?? "Could not save the review.")
    return false
  }

  const pendingCount = applications.filter((application) => application.status === "pending").length

  const outletContext: AdminOutletContext = {
    admin,
    applications,
    onReview: reviewApplication,
  }

  return (
    <div className="flex min-h-screen bg-admin-bg">
      <AdminSidebar admin={admin} applications={applications} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar admin={admin} pendingCount={pendingCount} />

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-admin-primary p-2 lg:hidden">
          {adminNavLinks.map(({ label, section, icon, roles }) => (
            <AdminNavItem
              key={section}
              label={label}
              icon={icon}
              to={adminPath(section)}
              badge={countPendingForLink(applications, roles)}
              compact
            />
          ))}
        </nav>

        <main className="flex-1 p-4 md:p-8">
          {/* CHANGED: show a load / save error from the API */}
          {isError && (
            <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600" role="alert">
              {isError}
            </p>
          )}
          <Outlet context={outletContext} />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
