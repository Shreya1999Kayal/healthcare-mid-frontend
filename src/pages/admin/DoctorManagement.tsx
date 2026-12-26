import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Stethoscope, UserCheck, UserX } from "lucide-react"
import { toast } from "sonner"
import AdminFilterBar from "../../components/admin/AdminFilterBar"
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminStatusBadge from "../../components/admin/AdminStatusBadge"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminTable from "../../components/admin/AdminTable"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
import {
  adminCellClass,
  adminDangerButtonClass,
  adminHospitalActiveStyles,
  adminOutlineButtonClass,
  adminPageLimits,
  adminRowClass,
  adminSuccessButtonClass,
  adminViewButtonClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper"
import { listOptions, styleOptions } from "../../services/helper/adminHelper/adminManagement.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  deleteDoctorThunk,
  getAdminDoctorsThunk,
  setLimit,
  setNext,
  setPrev,
  setSearch,
  setSpecialisation,
  setStatus,
  toggleDoctorActiveThunk,
} from "../../store/slice/adminDoctor.slice"
import type { AdminDoctorRow } from "../../types/type/adminType/AdminManagement.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: whole page now uses the API + Redux (mock adminDoctors, useState, Suspend and the modal removed)
// Same flow as HospitalManagement
const DoctorManagement = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isLoading, isError, adminDoctors, stats, specialisations, filters, pagination } = useAppSelector(
    (state) => state.adminDoctor,
  )

  // load again when page, limit or a filter changes
  useEffect(() => {
    dispatch(
      getAdminDoctorsThunk({
        page: pagination.page,
        limit: pagination.limit,
        search: filters.search,
        specialisation: filters.specialisation,
        status: filters.status,
      }),
    )
  }, [dispatch, pagination.page, pagination.limit, filters.search, filters.specialisation, filters.status])

  const reload = () =>
    dispatch(
      getAdminDoctorsThunk({
        page: pagination.page,
        limit: pagination.limit,
        search: filters.search,
        specialisation: filters.specialisation,
        status: filters.status,
      }),
    )

  const toggleActive = async (doctor: AdminDoctorRow) => {
    if (doctor.isActive && !(await confirmAction(`Make ${doctor.name} inactive? The doctor will not be able to log in.`))) return // CHANGED: themed dialog

    const response = await dispatch(toggleDoctorActiveThunk(doctor.userId))

    if (toggleDoctorActiveThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the doctor status.")
    }
  }

  const deleteDoctor = async (doctor: AdminDoctorRow) => {
    const sure = await confirmAction( // CHANGED: themed dialog
      `Delete ${doctor.name}? This permanently deletes the doctor, chambers and schedule. This cannot be undone.`,
    )
    if (!sure) return

    const response = await dispatch(deleteDoctorThunk(doctor.userId))

    if (deleteDoctorThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      reload() // refill the page and the cards
    } else {
      toast.error(response.payload?.message ?? "Could not delete the doctor.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Doctor management" subtitle="Approved doctors, their chambers and schedule." />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard label="Approved doctors" value={stats.total} hint="All accounts" icon={Stethoscope} />
        <AdminSummaryCard label="Active" value={stats.active} hint="Can log in" icon={UserCheck} />
        <AdminSummaryCard label="Inactive" value={stats.inactive} hint="Login blocked" icon={UserX} />
      </div>

      <AdminFilterBar
        search={filters.search}
        onSearch={(value) => dispatch(setSearch(value))}
        placeholder="Search doctor name or email"
        filters={[
          {
            label: "All specialisations",
            value: filters.specialisation,
            options: listOptions(specialisations),
            onChange: (value) => dispatch(setSpecialisation(value)),
          },
          {
            label: "All statuses",
            value: filters.status,
            options: styleOptions(adminHospitalActiveStyles), // active / inactive (same badge as hospitals)
            onChange: (value) => dispatch(setStatus(value)),
          },
        ]}
      />

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading doctors...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        <AdminTable
          headers={["Doctor", "Specialisation", "Experience", "Chambers", "Appointments", "Rating", "Account", "Actions"]}
          isEmpty={adminDoctors.length === 0}
        >
          {adminDoctors.map((doctor) => (
            <tr key={doctor.id} className={adminRowClass}>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{doctor.name}</p>
                <p className="text-xs text-admin-muted">
                  {doctor.qualification} · {doctor.doctorCode}
                </p>
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{doctor.specialisation}</td>
              <td className={`${adminCellClass} text-admin-text`}>{doctor.experience} yrs</td>
              <td className={`${adminCellClass} text-admin-text`}>{doctor.chambers}</td>
              {/* no appointment / review API yet */}
              <td className={`${adminCellClass} text-admin-muted`}>—</td>
              <td className={`${adminCellClass} text-admin-muted`}>—</td>
              <td className={adminCellClass}>
                <AdminStatusBadge style={adminHospitalActiveStyles[doctor.isActive ? "active" : "inactive"]} />
              </td>
              <td className={adminCellClass}>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(adminPath(`doctors/${doctor.userId}/overview`))}
                    className={adminViewButtonClass}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(doctor)}
                    className={doctor.isActive ? adminOutlineButtonClass : adminSuccessButtonClass}
                  >
                    {doctor.isActive ? "Make inactive" : "Make active"}
                  </button>
                  <button type="button" onClick={() => deleteDoctor(doctor)} className={adminDangerButtonClass}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {/* Pagination (same as HospitalManagement) */}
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
          Page {pagination.page} of {pagination.totalPages || 1} · {pagination.totalItems} doctors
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

export default DoctorManagement
