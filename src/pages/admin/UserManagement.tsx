import { useEffect } from "react" // CHANGED: useState removed
import { UserCheck, Users, UserX } from "lucide-react"
import { toast } from "sonner" // CHANGED: toast instead of AdminMessage
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminCellClass,
  adminDangerButtonClass,
  adminOutlineButtonClass,
  adminPageLimits,
  adminRowClass,
  adminSuccessButtonClass,
  adminUserRoleLabels,
  adminUserStatusStyles,
} from "../../constants/adminConstants/adminManagement.constants" // CHANGED: no mock adminUsers
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { labelOptions, styleOptions } from "../../services/helper/adminHelper/adminManagement.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getAdminUsersThunk,
  setLimit,
  setNext,
  setPrev,
  setRole,
  setSearch,
  setStatus,
  toggleUserBlockThunk,
} from "../../store/slice/adminUser.slice"
import type { AdminUser } from "../../types/type/adminType/AdminManagement.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: whole page now uses the API + Redux (mock adminUsers and useState removed)
// Same flow as DoctorManagement
const UserManagement = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, adminUsers, stats, filters, pagination } = useAppSelector((state) => state.adminUser)

  // load again when page, limit or a filter changes
  useEffect(() => {
    dispatch(
      getAdminUsersThunk({
        page: pagination.page,
        limit: pagination.limit,
        search: filters.search,
        role: filters.role,
        status: filters.status,
      }),
    )
  }, [dispatch, pagination.page, pagination.limit, filters.search, filters.role, filters.status])

  // CHANGED: saves on the backend
  const toggleBlock = async (user: AdminUser) => {
    if (user.status === "active" && !(await confirmAction(`Block ${user.name}? They will not be able to log in.`))) return // CHANGED: themed dialog

    const response = await dispatch(toggleUserBlockThunk(user.id))

    if (toggleUserBlockThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the user status.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="User management" subtitle="Every registered account and its role." />

      {/* CHANGED: counts from the API */}
      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard label="Total users" value={stats.total} hint="All roles" icon={Users} />
        <AdminSummaryCard label="Active" value={stats.active} hint="Can log in" icon={UserCheck} />
        <AdminSummaryCard label="Blocked" value={stats.blocked} hint="Login stopped" icon={UserX} />
      </div>

      {/* CHANGED: filters live in Redux */}
      <AdminFilterBar
        search={filters.search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search name, email or phone"
        filters={[
          {
            label: "All roles",
            value: filters.role,
            options: labelOptions(adminUserRoleLabels),
            onChange: (value) => dispatch(setRole(value)),
          },
          {
            label: "All statuses",
            value: filters.status,
            options: styleOptions(adminUserStatusStyles),
            onChange: (value) => dispatch(setStatus(value)),
          },
        ]}
      />

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading users...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        <AdminTable headers={["User", "Role", "Phone", "City", "Joined", "Status", "Action"]} isEmpty={adminUsers.length === 0}>
          {adminUsers.map((user) => (
            <tr key={user.id} className={adminRowClass}>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{user.name}</p>
                <p className="text-xs text-admin-muted">{user.email}</p>
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{adminUserRoleLabels[user.role]}</td>
              <td className={`${adminCellClass} text-admin-text`}>{user.phone}</td>
              <td className={`${adminCellClass} text-admin-text`}>{user.city}</td>
              <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(user.joinedOn)}</td>
              <td className={adminCellClass}>
                <AdminStatusBadge style={adminUserStatusStyles[user.status]} />
              </td>
              <td className={adminCellClass}>
                <button
                  type="button"
                  onClick={() => toggleBlock(user)}
                  className={user.status === "active" ? adminDangerButtonClass : adminSuccessButtonClass}
                >
                  {user.status === "active" ? "Block" : "Unblock"}
                </button>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {/* CHANGED: pagination (same as DoctorManagement) */}
      <div className={`${adminCardClass} flex flex-wrap items-center justify-between gap-3`}>
        <select
          value={pagination.limit}
          onChange={(e) => dispatch(setLimit(Number(e.target.value)))}
          aria-label="Rows per page"
          className={adminFieldClass}
        >
          {adminPageLimits.map((limit) => (
            <option key={limit} value={limit}>
              {limit} per page
            </option>
          ))}
        </select>

        <p className="text-sm text-admin-muted">
          Page {pagination.page} of {pagination.totalPages || 1} · {pagination.totalItems} users
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={pagination.page === 1}
            onClick={() => dispatch(setPrev())}
            className={`${adminOutlineButtonClass} disabled:opacity-40`}
          >
            Prev
          </button>
          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => dispatch(setNext())}
            className={`${adminOutlineButtonClass} disabled:opacity-40`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserManagement
