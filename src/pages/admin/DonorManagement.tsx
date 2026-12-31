import { useEffect } from "react" // CHANGED: useState removed
import { CircleCheck, Heart, UserX } from "lucide-react"
import { toast } from "sonner" // CHANGED: toast instead of AdminMessage
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminBloodGroups,
  adminCellClass,
  adminDangerButtonClass,
  adminEligibilityOptions,
  adminOutlineButtonClass,
  adminPageLimits,
  adminProviderStatusStyles,
  adminRowClass,
  adminSuccessButtonClass,
} from "../../constants/adminConstants/adminManagement.constants" // CHANGED: no mock adminDonors
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { listOptions, styleOptions } from "../../services/helper/adminHelper/adminManagement.helper"
import { confirmAction } from "../../services/helper/confirm.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getAdminDonorsThunk,
  setBloodGroup,
  setEligibility,
  setLimit,
  setNext,
  setPrev,
  setSearch,
  setStatus,
  toggleDonorActiveThunk,
} from "../../store/slice/adminDonor.slice"
import type { AdminDonor } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: whole page now uses the API + Redux (mock data and useState removed)
const DonorManagement = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, donors, stats, filters, pagination } = useAppSelector((state) => state.adminDonor)
  const { page, limit } = pagination
  const { search, bloodGroup, eligibility, status } = filters

  // load again when page, limit or a filter changes
  useEffect(() => {
    dispatch(getAdminDonorsThunk({ page, limit, search, bloodGroup, eligibility, status }))
  }, [dispatch, page, limit, search, bloodGroup, eligibility, status])

  const toggleSuspend = async (donor: AdminDonor) => {
    if (donor.isActive && !(await confirmAction(`Suspend ${donor.name}? They can't log in or get new requests.`))) return

    const response = await dispatch(toggleDonorActiveThunk(donor.userId))

    if (toggleDonorActiveThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getAdminDonorsThunk({ page, limit, search, bloodGroup, eligibility, status })) // refresh badge + cards
    } else {
      toast.error(response.payload?.message ?? "Could not change the donor status.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Donor management" subtitle="Blood group, last donation and who can donate now." />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard label="Donors" value={stats.total} hint="Approved accounts" icon={Heart} />
        <AdminSummaryCard label="Eligible now" value={stats.eligible} hint="Active and can donate today" icon={CircleCheck} />
        <AdminSummaryCard label="Suspended" value={stats.suspended} hint="Login blocked" icon={UserX} />
      </div>

      <AdminFilterBar
        search={search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search name, city, phone or ID"
        filters={[
          {
            label: "All blood groups",
            value: bloodGroup,
            options: listOptions(adminBloodGroups),
            onChange: (value) => dispatch(setBloodGroup(value)),
          },
          {
            label: "Any eligibility",
            value: eligibility,
            options: adminEligibilityOptions,
            onChange: (value) => dispatch(setEligibility(value)),
          },
          {
            label: "All statuses",
            value: status,
            options: styleOptions(adminProviderStatusStyles),
            onChange: (value) => dispatch(setStatus(value)),
          },
        ]}
      />

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading donors...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        <AdminTable
          headers={["Donor", "Blood group", "City", "Last donation", "Donations", "Eligibility", "Status", "Action"]}
          isEmpty={donors.length === 0}
        >
          {donors.map((donor) => (
            <tr key={donor.id} className={adminRowClass}>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{donor.name}</p>
                <p className="text-xs text-admin-muted">{donor.phone}</p>
              </td>
              <td className={`${adminCellClass} font-extrabold text-red-600`}>{donor.bloodGroup}</td>
              <td className={`${adminCellClass} text-admin-text`}>{donor.city}</td>
              <td className={`${adminCellClass} text-admin-text`}>
                {donor.lastDonation ? formatAdminDate(donor.lastDonation) : "Never"}
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{donor.donations}</td>
              {/* CHANGED: eligibility comes from the API (3 values) */}
              <td className={adminCellClass}>
                {donor.eligibility === "eligible" && (
                  <AdminStatusBadge style={{ label: "Eligible", className: "bg-emerald-50 text-emerald-700" }} />
                )}
                {donor.eligibility === "waiting" && (
                  <AdminStatusBadge
                    style={{ label: `From ${formatAdminDate(donor.nextDate)}`, className: "bg-amber-50 text-amber-700" }}
                  />
                )}
                {donor.eligibility === "notEligible" && (
                  <>
                    <AdminStatusBadge style={{ label: "Not eligible", className: "bg-red-50 text-red-600" }} />
                    <p className="mt-1 text-xs text-admin-muted">{donor.reason}</p>
                  </>
                )}
              </td>
              <td className={adminCellClass}>
                <AdminStatusBadge style={adminProviderStatusStyles[donor.isActive ? "active" : "suspended"]} />
              </td>
              <td className={adminCellClass}>
                <button
                  type="button"
                  onClick={() => toggleSuspend(donor)}
                  className={donor.isActive ? adminDangerButtonClass : adminSuccessButtonClass}
                >
                  {donor.isActive ? "Suspend" : "Reactivate"}
                </button>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {/* CHANGED: pagination (same as BloodBankManagement) */}
      <div className={`${adminCardClass} flex flex-wrap items-center justify-between gap-3`}>
        <select
          value={limit}
          onChange={(e) => dispatch(setLimit(Number(e.target.value)))}
          aria-label="Rows per page"
          className={adminFieldClass}
        >
          {adminPageLimits.map((option) => (
            <option key={option} value={option}>
              {option} per page
            </option>
          ))}
        </select>

        <p className="text-sm text-admin-muted">
          Page {page} of {pagination.totalPages || 1} · {pagination.totalItems} donors
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => dispatch(setPrev())}
            className={`${adminOutlineButtonClass} disabled:opacity-40`}
          >
            Prev
          </button>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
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

export default DonorManagement
