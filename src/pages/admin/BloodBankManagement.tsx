import { useEffect } from "react" // CHANGED: useState removed
import { AlertTriangle, CalendarDays, Droplets } from "lucide-react"
import { toast } from "sonner" // CHANGED: toast instead of AdminMessage
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminBloodBankTabs,
  adminBloodGroups,
  adminCampStatusStyles,
  adminCellClass,
  adminDangerButtonClass,
  adminOutlineButtonClass,
  adminPageLimits,
  adminProviderStatusStyles,
  adminRowClass,
  adminSuccessButtonClass,
} from "../../constants/adminConstants/adminManagement.constants" // CHANGED: no mock adminBloodBanks / adminCamps
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { getTotalUnits, styleOptions } from "../../services/helper/adminHelper/adminManagement.helper"
import { confirmAction } from "../../services/helper/confirm.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getAdminBloodBanksThunk,
  getAdminCampsThunk,
  setCampStatus,
  setLimit,
  setNext,
  setPrev,
  setSearch,
  setTab,
  toggleBloodBankActiveThunk,
} from "../../store/slice/adminBloodBank.slice"
import type { AdminBloodBank } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: whole page now uses the API + Redux (mock data and useState removed)
const BloodBankManagement = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, banks, camps, stats, tab, filters, pagination } = useAppSelector(
    (state) => state.adminBloodBank,
  )
  const { page, limit } = pagination
  const { search, campStatus } = filters

  // load the open tab; again when page, limit or a filter changes
  useEffect(() => {
    if (tab === "banks") {
      dispatch(getAdminBloodBanksThunk({ page, limit, search }))
    } else {
      dispatch(getAdminCampsThunk({ page, limit, search, status: campStatus }))
    }
  }, [dispatch, tab, page, limit, search, campStatus])

  const toggleSuspend = async (bank: AdminBloodBank) => {
    if (bank.isActive && !(await confirmAction(`Suspend ${bank.name}? It can't log in or receive new requests.`))) return

    const response = await dispatch(toggleBloodBankActiveThunk(bank.userId))

    if (toggleBloodBankActiveThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getAdminBloodBanksThunk({ page, limit, search })) // refresh badge, cards and alerts
    } else {
      toast.error(response.payload?.message ?? "Could not change the blood bank status.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Blood bank management" subtitle="Blood stock of every bank and the donation camps." />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard label="Blood banks" value={stats.total} hint="Approved accounts" icon={Droplets} />
        <AdminSummaryCard label="Low stock" value={stats.lowStockBanks.length} hint="Active banks at their own limit" icon={AlertTriangle} />
        <AdminSummaryCard label="Upcoming camps" value={stats.upcomingCamps} hint="After today" icon={CalendarDays} />
      </div>

      {stats.lowStockBanks.length > 0 && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-red-700">
            <AlertTriangle size={16} /> Low stock alerts
          </h2>
          <ul className="mt-2 flex flex-col gap-1 text-sm text-red-700">
            {stats.lowStockBanks.map((bank) => (
              <li key={bank.id}>
                <span className="font-semibold">{bank.name}:</span> {bank.groups.join(", ")}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        {adminBloodBankTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setTab(option.value))}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === option.value
                ? "bg-admin-primary text-white"
                : "border border-admin-border bg-admin-card text-admin-text hover:bg-admin-bg"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <AdminFilterBar
        search={search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder={tab === "banks" ? "Search bank, city or ID" : "Search camp, organiser or city"}
        filters={
          tab === "camps"
            ? [
                {
                  label: "All statuses",
                  value: campStatus,
                  options: styleOptions(adminCampStatusStyles),
                  onChange: (value) => dispatch(setCampStatus(value)),
                },
              ]
            : []
        }
      />

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : tab === "camps" ? (
        <AdminTable
          headers={["Camp", "Organiser", "Blood bank", "Date", "Registered", "Collected", "Status"]}
          isEmpty={camps.length === 0}
        >
          {camps.map((camp) => (
            <tr key={camp.id} className={adminRowClass}>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{camp.title}</p>
                <p className="text-xs text-admin-muted">{camp.city}</p>
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{camp.organiser}</td>
              <td className={`${adminCellClass} text-admin-text`}>{camp.bloodBank}</td>
              <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(camp.date)}</td>
              <td className={`${adminCellClass} text-admin-text`}>{camp.registered}</td>
              <td className={`${adminCellClass} text-admin-text`}>
                {camp.collected === null ? "—" : `${camp.collected} units`}
              </td>
              <td className={adminCellClass}>
                <AdminStatusBadge style={adminCampStatusStyles[camp.status]} />
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : banks.length === 0 ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Nothing found.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {banks.map((bank) => (
            <article key={bank.id} className={adminCardClass}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-admin-text">{bank.name}</h3>
                  <p className="text-xs text-admin-muted">
                    {bank.city} · {bank.linkedHospital ? `Linked to ${bank.linkedHospital}` : "No linked hospital"}
                  </p>
                </div>
                <AdminStatusBadge style={adminProviderStatusStyles[bank.isActive ? "active" : "suspended"]} />
              </div>

              <p className="mt-3 text-sm text-admin-muted">
                Total stock: <span className="font-bold text-admin-text">{getTotalUnits(bank.stock)} units</span>
              </p>

              <div className="mt-3 grid grid-cols-4 gap-2">
                {adminBloodGroups.map((group) => (
                  <div
                    key={group}
                    className={`rounded-lg px-2 py-2 text-center ${
                      bank.lowGroups.includes(group) ? "bg-red-50 text-red-700" : "bg-admin-bg text-admin-text"
                    }`}
                  >
                    <p className="text-xs font-semibold">{group}</p>
                    <p className="text-lg font-extrabold">{bank.stock[group]}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => toggleSuspend(bank)}
                  className={bank.isActive ? adminDangerButtonClass : adminSuccessButtonClass}
                >
                  {bank.isActive ? "Suspend" : "Reactivate"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CHANGED: pagination (same as DoctorManagement) */}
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
          Page {page} of {pagination.totalPages || 1} · {pagination.totalItems} {tab === "banks" ? "blood banks" : "camps"}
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

export default BloodBankManagement
