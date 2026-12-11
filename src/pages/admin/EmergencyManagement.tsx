import { useEffect } from "react" // CHANGED: useState removed
import { Activity, BedDouble, DoorOpen, Siren } from "lucide-react" // CHANGED: 4 cards
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminEmergencyStatusStyles,
  adminOutlineButtonClass,
  adminPageLimits,
} from "../../constants/adminConstants/adminManagement.constants" // CHANGED: no mock adminEmergencyCases
import { formatReportedAt, styleOptions } from "../../services/helper/adminHelper/adminManagement.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getAdminEmergencyThunk,
  setHospital,
  setLimit,
  setNext,
  setPrev,
  setSearch,
  setStatus,
} from "../../store/slice/adminEmergency.slice"

// CHANGED: whole page now uses the API + Redux (mock data and useState removed)
// View only: hospitals update their own emergency cases
const EmergencyManagement = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, cases, stats, hospitalOptions, filters, pagination } = useAppSelector(
    (state) => state.adminEmergency,
  )

  // load again when page, limit or a filter changes
  useEffect(() => {
    dispatch(
      getAdminEmergencyThunk({
        page: pagination.page,
        limit: pagination.limit,
        search: filters.search,
        hospitalId: filters.hospitalId,
        status: filters.status,
      }),
    )
  }, [dispatch, pagination.page, pagination.limit, filters.search, filters.hospitalId, filters.status])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Emergency cases" subtitle="Emergency cases reported by hospitals." />

      {/* CHANGED: counts from the API, real statuses */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard label="Incoming" value={stats.incoming} hint="On the way" icon={Siren} />
        <AdminSummaryCard label="Arrived" value={stats.arrived} hint="Reached the ER" icon={DoorOpen} />
        <AdminSummaryCard label="In treatment" value={stats.inTreatment} hint="Being treated" icon={Activity} />
        <AdminSummaryCard label="Admitted" value={stats.admitted} hint="Moved to a ward" icon={BedDouble} />
      </div>

      {/* CHANGED: filters live in Redux, hospital dropdown comes from the API */}
      <AdminFilterBar
        search={filters.search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search patient, condition or hospital"
        filters={[
          {
            label: "All statuses",
            value: filters.status,
            options: styleOptions(adminEmergencyStatusStyles),
            onChange: (value) => dispatch(setStatus(value)),
          },
          { label: "All hospitals", value: filters.hospitalId, options: hospitalOptions, onChange: (value) => dispatch(setHospital(value)) },
        ]}
      />

      {/* CHANGED: loading / error / empty */}
      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading emergency cases...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : cases.length === 0 ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Nothing found.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cases.map((item) => (
            <article key={item.id} className={`${adminCardClass} ${item.status === "incoming" ? "ring-2 ring-red-300" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-admin-text">
                    {item.patient}
                    {/* CHANGED: age can be unknown */}
                    {item.age !== null && <span className="font-normal text-admin-muted"> ({item.age} yrs)</span>}
                  </h3>
                  <p className="text-sm text-red-600">{item.condition}</p>
                  {/* CHANGED: priority from the API */}
                  <p className="text-xs capitalize text-admin-muted">Priority: {item.priority}</p>
                </div>
                <AdminStatusBadge style={adminEmergencyStatusStyles[item.status]} />
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-admin-muted">Hospital</dt>
                  <dd className="font-semibold text-admin-text">{item.hospital}</dd>
                </div>
                <div>
                  <dt className="text-xs text-admin-muted">Reported</dt>
                  {/* CHANGED: ISO date -> readable */}
                  <dd className="font-semibold text-admin-text">{formatReportedAt(item.reportedAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-admin-muted">Ambulance</dt>
                  <dd className="font-semibold text-admin-text">{item.ambulance || "Came on their own"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-admin-muted">City</dt>
                  <dd className="font-semibold text-admin-text">{item.city}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}

      {/* CHANGED: pagination (same as AppointmentManagement) */}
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
          Page {pagination.page} of {pagination.totalPages || 1} · {pagination.totalItems} cases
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

export default EmergencyManagement
