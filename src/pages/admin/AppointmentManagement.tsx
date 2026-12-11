import { useEffect } from "react" // CHANGED: useState removed
import { CalendarCheck, CircleCheck, CircleX, Clock } from "lucide-react"
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminAppointmentStatusStyles,
  adminCellClass,
  adminOutlineButtonClass,
  adminPageLimits,
  adminRowClass,
} from "../../constants/adminConstants/adminManagement.constants" // CHANGED: no mock adminAppointments
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { styleOptions } from "../../services/helper/adminHelper/adminManagement.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getAdminAppointmentsThunk,
  setDoctor,
  setHospital,
  setLimit,
  setNext,
  setPrev,
  setSearch,
  setStatus,
} from "../../store/slice/adminAppointment.slice"

// CHANGED: whole page now uses the API + Redux (mock adminAppointments and useState removed)
// View only: hospitals and doctors manage their own appointments
const AppointmentManagement = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, adminAppointments, stats, doctorOptions, hospitalOptions, filters, pagination } =
    useAppSelector((state) => state.adminAppointment)

  // load again when page, limit or a filter changes
  useEffect(() => {
    dispatch(
      getAdminAppointmentsThunk({
        page: pagination.page,
        limit: pagination.limit,
        search: filters.search,
        doctorId: filters.doctorId,
        hospitalId: filters.hospitalId,
        status: filters.status,
      }),
    )
  }, [dispatch, pagination.page, pagination.limit, filters.search, filters.doctorId, filters.hospitalId, filters.status])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Appointment management" subtitle="Every appointment across doctors and hospitals." />

      {/* CHANGED: counts from the API */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryCard label="Pending" value={stats.pending} hint="Waiting for the doctor" icon={Clock} />
        <AdminSummaryCard label="Confirmed" value={stats.confirmed} hint="Booked" icon={CalendarCheck} />
        <AdminSummaryCard label="Completed" value={stats.completed} hint="Visit done" icon={CircleCheck} />
        <AdminSummaryCard label="Cancelled" value={stats.cancelled} hint="By patient or doctor" icon={CircleX} />
      </div>

      {/* CHANGED: filters live in Redux, dropdowns come from the API */}
      <AdminFilterBar
        search={filters.search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search patient or ID"
        filters={[
          { label: "All doctors", value: filters.doctorId, options: doctorOptions, onChange: (value) => dispatch(setDoctor(value)) },
          { label: "All hospitals", value: filters.hospitalId, options: hospitalOptions, onChange: (value) => dispatch(setHospital(value)) },
          {
            label: "All statuses",
            value: filters.status,
            options: styleOptions(adminAppointmentStatusStyles),
            onChange: (value) => dispatch(setStatus(value)),
          },
        ]}
      />

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading appointments...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        <AdminTable headers={["Patient", "Doctor", "Hospital", "Date", "Time", "Status"]} isEmpty={adminAppointments.length === 0}>
          {adminAppointments.map((appointment) => (
            <tr key={appointment.id} className={adminRowClass}>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{appointment.patient}</p>
                {/* CHANGED: real Mongo id, last 6 characters only */}
                <p className="text-xs text-admin-muted">ID: {appointment.id.slice(-6)}</p>
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{appointment.doctor}</td>
              <td className={`${adminCellClass} text-admin-text`}>{appointment.hospital}</td>
              <td className={`${adminCellClass} text-admin-text`}>{formatAdminDate(appointment.date)}</td>
              <td className={`${adminCellClass} text-admin-text`}>{appointment.time}</td>
              <td className={adminCellClass}>
                <AdminStatusBadge style={adminAppointmentStatusStyles[appointment.status]} />
                {/* CHANGED: who cancelled */}
                {appointment.status === "cancelled" && appointment.cancelledBy && (
                  <p className="mt-1 text-xs text-admin-muted">by {appointment.cancelledBy}</p>
                )}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {/* CHANGED: pagination (same as UserManagement) */}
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
          Page {pagination.page} of {pagination.totalPages || 1} · {pagination.totalItems} appointments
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

export default AppointmentManagement
