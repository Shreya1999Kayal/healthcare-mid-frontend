import { useEffect } from "react" // CHANGED: useState removed
import { Clock, Droplet, PackageCheck, Siren } from "lucide-react"
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminBloodGroups,
  adminBloodRequestStatusStyles,
  adminCellClass,
  adminOutlineButtonClass,
  adminPageLimits,
  adminRequestSourceOptions,
  adminRequestTypeOptions,
  adminRowClass,
} from "../../constants/adminConstants/adminManagement.constants" // CHANGED: no mock adminBloodRequests
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { listOptions, styleOptions } from "../../services/helper/adminHelper/adminManagement.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getAdminBloodRequestsThunk,
  setBloodGroup,
  setLimit,
  setNext,
  setPrev,
  setSearch,
  setSource,
  setStatus,
  setUrgency,
} from "../../store/slice/adminBloodRequest.slice"

// CHANGED: whole page now uses the API + Redux, view only (mock data, useState and the flag button removed)
const BloodRequestManagement = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, requests, stats, filters, pagination } = useAppSelector(
    (state) => state.adminBloodRequest,
  )
  const { page, limit } = pagination
  const { search, status, bloodGroup, urgency, source } = filters

  // load again when page, limit or a filter changes
  useEffect(() => {
    dispatch(getAdminBloodRequestsThunk({ page, limit, search, status, bloodGroup, urgency, source }))
  }, [dispatch, page, limit, search, status, bloodGroup, urgency, source])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Blood request management" subtitle="Every blood request from hospitals and patients." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard label="Total requests" value={stats.total} hint="All statuses" icon={Droplet} />
        <AdminSummaryCard label="Pending" value={stats.pending} hint="No provider accepted yet" icon={Clock} />
        <AdminSummaryCard label="Delivered" value={stats.delivered} hint="Delivered or donated" icon={PackageCheck} />
        <AdminSummaryCard label="Emergency" value={stats.emergency} hint="Marked by the requester" icon={Siren} />
      </div>

      <AdminFilterBar
        search={search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search patient, hospital, provider or ID"
        filters={[
          {
            label: "All statuses",
            value: status,
            options: styleOptions(adminBloodRequestStatusStyles),
            onChange: (value) => dispatch(setStatus(value)),
          },
          {
            label: "All blood groups",
            value: bloodGroup,
            options: listOptions(adminBloodGroups),
            onChange: (value) => dispatch(setBloodGroup(value)),
          },
          {
            label: "Any urgency",
            value: urgency,
            options: adminRequestTypeOptions,
            onChange: (value) => dispatch(setUrgency(value)),
          },
          {
            label: "Hospitals and patients",
            value: source,
            options: adminRequestSourceOptions,
            onChange: (value) => dispatch(setSource(value)),
          },
        ]}
      />

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading blood requests...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        <AdminTable
          headers={["Patient", "Blood", "Hospital", "Provider", "Requested by", "Requested on", "Status"]}
          isEmpty={requests.length === 0}
        >
          {requests.map((request) => (
            <tr key={request.id} className={adminRowClass}>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{request.patient}</p>
                {request.urgency === "emergency" && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    <Siren size={12} /> Emergency
                  </span>
                )}
                {request.urgency === "urgent" && <p className="text-xs font-semibold text-amber-500">Urgent</p>}
              </td>
              <td className={adminCellClass}>
                <p className="font-extrabold text-red-600">{request.bloodGroup}</p>
                <p className="text-xs text-admin-muted">{request.units} units</p>
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{request.hospital}</td>
              <td className={`${adminCellClass} text-admin-text`}>{request.provider}</td>
              <td className={`${adminCellClass} text-admin-text`}>
                {request.source === "hospital" ? "Hospital" : "Patient"}
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(request.requestedOn)}</td>
              <td className={adminCellClass}>
                <AdminStatusBadge style={adminBloodRequestStatusStyles[request.status]} />
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {/* CHANGED: pagination (same as DonorManagement) */}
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
          Page {page} of {pagination.totalPages || 1} · {pagination.totalItems} requests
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

export default BloodRequestManagement
