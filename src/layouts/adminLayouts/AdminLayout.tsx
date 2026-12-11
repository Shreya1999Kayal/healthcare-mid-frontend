import { useEffect } from "react" // CHANGED: useState removed (data is in Redux now)
import { Outlet, useLocation } from "react-router-dom"
import { toast } from "sonner" // CHANGED

import AdminSidebar from "./AdminSidebar"
import AdminTopbar from "./AdminTopbar"
import AdminNavItem from "../../components/admin/AdminNavItem"
import {
  adminDashboardLink, // CHANGED
  adminNavLinks,
  adminVerificationLinks,
} from "../../constants/adminConstants/adminDashboard.constants"
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper"
import { countPendingForLink } from "../../services/helper/adminHelper/adminVerification.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { getApplicationsThunk, reviewApplicationThunk } from "../../store/slice/admin.slice" // CHANGED
import { getAdminProfileThunk } from "../../store/slice/adminProfile.slice" // CHANGED
import type { AdminOutletContext } from "../../types/interface/adminInterface/AdminDashboard.interface"
import type { AdminAccount } from "../../types/type/adminType/AdminDashboard.type"
import type { AdminReviewDecision } from "../../types/type/adminType/AdminVerification.type"

const AdminLayout = () => {
  const { pathname } = useLocation()
  const dispatch = useAppDispatch() // CHANGED
  const { user } = useAppSelector((state) => state.auth) // CHANGED: the logged in admin
  const { applications, isError } = useAppSelector((state) => state.admin) // CHANGED: from the API, not mock data
  const { profile } = useAppSelector((state) => state.adminProfile) // CHANGED: name + photo from the profile API

  // every page opens from the top
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  // CHANGED: load the real applications once (sidebar badges + verification pages use them)
  useEffect(() => {
    dispatch(getApplicationsThunk())
  }, [dispatch])

  // CHANGED: load the admin profile once (header + sidebar use it)
  useEffect(() => {
    dispatch(getAdminProfileThunk())
  }, [dispatch])

  // CHANGED: profile first, login details until it loads
  const admin: AdminAccount = {
    id: user?.id ?? "",
    name: profile?.name ?? user?.name ?? "Admin",
    email: profile?.email ?? user?.email ?? "",
    photo: profile?.photo ?? "",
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
    <div className="flex min-h-screen bg-admin-bg text-admin-text"> {/* CHANGED: row 2 turned this into bg-admin-bg-soft, so put the page colour back; + light text by default */}
      <AdminSidebar admin={admin} applications={applications} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar admin={admin} pendingCount={pendingCount} />

        {/* Menu for small screens (the sidebar shows on large screens) */}
        <nav className="flex gap-2 overflow-x-auto bg-admin-navy p-2 lg:hidden"> {/* CHANGED: was bg-admin-primary; same colour as the sidebar */}
          {[adminDashboardLink, ...adminVerificationLinks, ...adminNavLinks].map(({ label, section, icon, roles }) => ( // CHANGED: Dashboard first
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
