import { useEffect } from "react"
import { useNavigate } from "react-router-dom" // CHANGED: View opens the details page
import { Hospital } from "lucide-react"
import { toast } from "sonner"
// CHANGED: AdminInfoModal removed (View is a page now)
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
import { adminPath } from "../../services/helper/adminHelper/adminDashboard.helper" // CHANGED: was formatAdminDate (only the modal used it)
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  deleteHospitalThunk,
  getAdminHospitalsThunk,
  setLimit,
  setNext,
  setPrev,
  toggleHospitalActiveThunk,
} from "../../store/slice/adminHospital.slice" // CHANGED: open / close dialog actions not needed here any more
import type { AdminHospital } from "../../types/type/adminType/AdminManagement.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// Like the Category page in the sample: everything comes from Redux, no useState
const HospitalManagement = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate() // CHANGED
  const { isLoading, isError, adminHospitals, pagination } = useAppSelector((state) => state.adminHospital) // CHANGED: dialog removed

  // load again when page or limit changes
  useEffect(() => {
    dispatch(getAdminHospitalsThunk({ page: pagination.page, limit: pagination.limit }))
  }, [dispatch, pagination.page, pagination.limit])

  const toggleActive = async (hospital: AdminHospital) => {
    if (hospital.isActive && !(await confirmAction(`Make ${hospital.name} inactive? It will not be able to log in.`))) return // CHANGED: themed dialog

    const response = await dispatch(toggleHospitalActiveThunk(hospital.userId))

    if (toggleHospitalActiveThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the hospital status.")
    }
  }

  const deleteHospital = async (hospital: AdminHospital) => {
    const sure = await confirmAction( // CHANGED: themed dialog
      `Delete ${hospital.name}? This permanently deletes the hospital and all its data. This cannot be undone.`,
    )
    if (!sure) return

    const response = await dispatch(deleteHospitalThunk(hospital.userId))

    if (deleteHospitalThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      // refill the page (or go back one page if it is now empty)
      dispatch(getAdminHospitalsThunk({ page: pagination.page, limit: pagination.limit }))
    } else {
      toast.error(response.payload?.message ?? "Could not delete the hospital.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Hospital management" subtitle="Approved hospitals with their branches, departments and doctors." />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryCard label="Approved hospitals" value={pagination.totalItems} hint="All approved accounts" icon={Hospital} />
      </div>

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading hospitals...</p>
      ) : isError ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{isError}</p>
      ) : (
        <AdminTable
          headers={["Hospital", "City", "Branches", "Departments", "Doctors", "Beds", "Account", "Actions"]}
          isEmpty={adminHospitals.length === 0}
        >
          {adminHospitals.map((hospital) => (
            <tr key={hospital.id} className={adminRowClass}>
              <td className={adminCellClass}>
                <p className="font-semibold text-admin-text">{hospital.name}</p>
                <p className="text-xs text-admin-muted">{hospital.hospitalType}</p>
              </td>
              <td className={`${adminCellClass} text-admin-text`}>{hospital.city}</td>
              <td className={`${adminCellClass} text-admin-text`}>{hospital.branches.length}</td>
              <td className={`${adminCellClass} text-admin-text`}>{hospital.departments.length}</td>
              <td className={`${adminCellClass} text-admin-text`}>{hospital.doctors}</td>
              <td className={`${adminCellClass} text-admin-text`}>{hospital.totalBeds}</td>
              <td className={adminCellClass}>
                <AdminStatusBadge style={adminHospitalActiveStyles[hospital.isActive ? "active" : "inactive"]} />
              </td>
              <td className={adminCellClass}>
                <div className="flex flex-wrap gap-2">
                  {/* CHANGED: View opens the details page (Overview tab) instead of the modal */}
                  <button
                    type="button"
                    onClick={() => navigate(adminPath(`hospitals/${hospital.userId}/overview`))}
                    className={adminViewButtonClass}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(hospital)}
                    className={hospital.isActive ? adminOutlineButtonClass : adminSuccessButtonClass}
                  >
                    {hospital.isActive ? "Make inactive" : "Make active"}
                  </button>
                  <button type="button" onClick={() => deleteHospital(hospital)} className={adminDangerButtonClass}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {/* Pagination (same idea as the CategoryTable in the sample) */}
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
          Page {pagination.page} of {pagination.totalPages || 1} · {pagination.totalItems} hospitals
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

      {/* CHANGED: View modal removed, View now opens /adminDashboard/hospitals/:userId/overview */}
    </div>
  )
}

export default HospitalManagement
