import { useEffect, useState } from "react" // CHANGED: useEffect to load from the API
import { BedDouble, CircleCheck, GitBranch, Plus, Search } from "lucide-react"
import { toast } from "sonner" // CHANGED
import BranchCard from "../../components/hospital/BranchCard"
import BranchForm from "../../components/hospital/BranchForm"
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { branchFilters } from "../../constants/hospitalConstants/hospitalBranch.constants" // CHANGED: hospitalBranches removed
import { filterBranches } from "../../services/helper/hospitalHelper/hospitalBranch.helper" // CHANGED: fromBranchForm removed
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  deleteBranchThunk,
  getBranchesThunk,
  saveBranchThunk,
  updateBranchStatusThunk,
} from "../../store/slice/hospital.slice" // CHANGED
import type { BranchFilter, BranchFormValues, HospitalBranch } from "../../types/type/hospitalType/HospitalBranch.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const Branches = () => {
  const dispatch = useAppDispatch() // CHANGED
  const { branches, isLoading } = useAppSelector((state) => state.hospital) // CHANGED: real branches from the API

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<HospitalBranch | undefined>()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<BranchFilter>("all")
  const [message, setMessage] = useState("")

  // CHANGED: load when the page opens (first time also creates the main branch)
  useEffect(() => {
    dispatch(getBranchesThunk())
  }, [dispatch])

  const shownBranches = filterBranches(branches, search, filter)
  const activeCount = branches.filter((branch) => branch.status === "active").length
  const totalBeds = branches.reduce((sum, branch) => sum + branch.beds, 0)

  const openAdd = () => {
    setEditing(undefined)
    setFormOpen(true)
    setMessage("")
  }

  const openEdit = (branch: HospitalBranch) => {
    setEditing(branch)
    setFormOpen(true)
    setMessage("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(undefined)
  }

  // CHANGED: saves on the backend (add or edit)
  const saveBranch = async (values: BranchFormValues) => {
    const response = await dispatch(saveBranchThunk({ id: editing?.id, values }))

    if (saveBranchThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      closeForm()
    } else {
      toast.error(response.payload?.message ?? "Could not save the branch.")
    }
  }

  // CHANGED: deletes on the backend
  const deleteBranch = async (branch: HospitalBranch) => {
    if (!(await confirmAction(`Delete ${branch.name}?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteBranchThunk(branch.id))

    if (deleteBranchThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the branch.")
    }
  }

  // CHANGED: turns on / off on the backend
  const toggleStatus = async (branchId: string) => {
    const branch = branches.find((item) => item.id === branchId)
    if (!branch) return

    const next = branch.status === "active" ? "inactive" : "active"
    const response = await dispatch(updateBranchStatusThunk({ id: branchId, status: next }))

    if (updateBranchStatusThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the branch status.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Branches</h1>
          <p className="text-sm text-hospital-muted">Manage all branches of your hospital.</p>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white hover:bg-hospital-primary-dark"
          >
            <Plus size={16} /> Add branch
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <HospitalSummaryCard label="Total branches" value={branches.length} hint="Including main branch" icon={GitBranch} />
        <HospitalSummaryCard label="Active" value={activeCount} hint="Open for patients" icon={CircleCheck} />
        <HospitalSummaryCard label="Total beds" value={totalBeds} hint="All branches" icon={BedDouble} />
      </div>

      {formOpen && <BranchForm key={editing?.id ?? "new"} branch={editing} onSave={saveBranch} onCancel={closeForm} />}

      <div className={`${hospitalCardClass} flex flex-wrap items-center justify-between gap-3`}>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, city or manager"
            aria-label="Search branches"
            className={`${hospitalFieldClass} w-full pl-9`}
          />
        </div>
        <div className="flex gap-2">
          {branchFilters.map((option) => (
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

      {/* CHANGED: loading text while the first request runs */}
      {isLoading && branches.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading branches...</p>
      ) : shownBranches.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No branches match your search.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shownBranches.map((branch) => (
            <BranchCard key={branch.id} branch={branch} onEdit={openEdit} onDelete={deleteBranch} onToggleStatus={toggleStatus} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Branches
