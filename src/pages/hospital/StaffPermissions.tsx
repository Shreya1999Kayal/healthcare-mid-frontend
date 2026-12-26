import { useEffect, useState } from "react" // CHANGED: useEffect to load from the API
import { Moon, Search, UserPlus, UserRoundCheck, Users, UserX } from "lucide-react"
import { toast } from "sonner" // CHANGED: show API errors
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import StaffForm from "../../components/hospital/StaffForm"
import StaffTable from "../../components/hospital/StaffTable"
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { staffStatusFilters } from "../../constants/hospitalConstants/hospitalStaff.constants" // CHANGED: mock hospitalStaff removed
import { filterStaff, toStaffForm } from "../../services/helper/hospitalHelper/hospitalStaff.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { deleteStaffThunk, getStaffThunk, saveStaffThunk } from "../../store/slice/hospital.slice" // CHANGED
import type { HospitalStaff, StaffFilter, StaffFormValues, StaffStatus } from "../../types/type/hospitalType/HospitalStaff.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const StaffPermissions = () => {
  const dispatch = useAppDispatch() // CHANGED
  const { staff, isLoading } = useAppSelector((state) => state.hospital) // CHANGED: real staff from the API

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<HospitalStaff | undefined>()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<StaffFilter>("all") // CHANGED: status filter replaces role filter
  const [message, setMessage] = useState("")

  // CHANGED: load when the page opens (new hospital gets an empty list)
  useEffect(() => {
    dispatch(getStaffThunk())
  }, [dispatch])

  const shownStaff = filterStaff(staff, search, filter)
  const countByStatus = (status: StaffStatus) => staff.filter((member) => member.status === status).length
  const nightCount = staff.filter((member) => member.shift === "night").length

  const openAdd = () => {
    setEditing(undefined)
    setFormOpen(true)
    setMessage("")
  }

  const openEdit = (member: HospitalStaff) => {
    setEditing(member)
    setFormOpen(true)
    setMessage("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(undefined)
  }

  // CHANGED: saves on the backend (add or edit)
  const saveStaff = async (values: StaffFormValues) => {
    const response = await dispatch(saveStaffThunk({ id: editing?.id, values }))

    if (saveStaffThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      closeForm()
    } else {
      toast.error(response.payload?.message ?? "Could not save the staff.") // e.g. email already used (409)
    }
  }

  // CHANGED: no PATCH /status on the backend, so PUT the same data with the new status
  const toggleStatus = async (member: HospitalStaff) => {
    const next: StaffStatus = member.status === "active" ? "inactive" : "active"
    const response = await dispatch(saveStaffThunk({ id: member.id, values: { ...toStaffForm(member), status: next } }))

    if (saveStaffThunk.fulfilled.match(response)) {
      setMessage(next === "inactive" ? `${member.name} is inactive.` : `${member.name} is active again.`)
    } else {
      toast.error(response.payload?.message ?? "Could not change the status.")
    }
  }

  // CHANGED: deletes on the backend
  const removeStaff = async (member: HospitalStaff) => {
    if (!(await confirmAction(`Delete ${member.name}?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteStaffThunk(member.id))

    if (deleteStaffThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the staff.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Staff and permissions</h1>
          <p className="text-sm text-hospital-muted">Staff records and the sections each one manages.</p>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white hover:bg-hospital-primary-dark"
          >
            <UserPlus size={16} /> Add staff
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      {/* CHANGED: Invited / Suspended cards replaced */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HospitalSummaryCard label="Total staff" value={staff.length} hint="In this hospital" icon={Users} />
        <HospitalSummaryCard label="Active" value={countByStatus("active")} hint="Working now" icon={UserRoundCheck} />
        <HospitalSummaryCard label="Inactive" value={countByStatus("inactive")} hint="Not working" icon={UserX} />
        <HospitalSummaryCard label="Night shift" value={nightCount} hint="Staff on nights" icon={Moon} />
      </div>

      {formOpen && <StaffForm key={editing?.id ?? "new"} member={editing} staff={staff} onSave={saveStaff} onCancel={closeForm} />}

      <div className={`${hospitalCardClass} flex flex-wrap items-center justify-between gap-3`}>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or designation"
            aria-label="Search staff"
            className={`${hospitalFieldClass} w-full pl-9`}
          />
        </div>
        {/* CHANGED: status pills (same look as Departments) */}
        <div className="flex gap-2">
          {staffStatusFilters.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                filter === option.value
                  ? "bg-hospital-primary text-white"
                  : "border border-hospital-border bg-white text-hospital-navy hover:bg-hospital-bg"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* CHANGED: loading -> empty (no staff yet) -> no search match -> table */}
      {isLoading && staff.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading staff...</p>
      ) : staff.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No staff yet. Add your first staff member.</p>
      ) : shownStaff.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No staff match your search.</p>
      ) : (
        <StaffTable staff={shownStaff} onEdit={openEdit} onToggleStatus={toggleStatus} onRemove={removeStaff} />
      )}
    </div>
  )
}

export default StaffPermissions
