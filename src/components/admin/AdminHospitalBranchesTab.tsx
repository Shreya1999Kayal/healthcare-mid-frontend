import { Plus } from "lucide-react"
import { toast } from "sonner"
import BranchCard from "../hospital/BranchCard"
import BranchForm from "../hospital/BranchForm"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { adminViewButtonClass } from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  closeForm,
  deleteAdminBranchThunk,
  openAddForm,
  openEditForm,
  saveAdminBranchThunk,
  updateAdminBranchStatusThunk,
} from "../../store/slice/adminHospitalDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { BranchFormValues, HospitalBranch } from "../../types/type/hospitalType/HospitalBranch.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: new file. Branches tab: same BranchCard / BranchForm as the hospital page, admin API
const AdminHospitalBranchesTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { branches, form } = useAppSelector((state) => state.adminHospitalDetails)

  const editing = branches.find((branch) => branch.id === form.editId)

  const openEdit = (branch: HospitalBranch) => {
    dispatch(openEditForm(branch.id))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const saveBranch = async (values: BranchFormValues) => {
    const response = await dispatch(saveAdminBranchThunk({ userId, id: editing?.id, values }))

    if (saveAdminBranchThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(closeForm())
    } else {
      toast.error(response.payload?.message ?? "Could not save the branch.")
    }
  }

  const toggleStatus = async (branchId: string) => {
    const branch = branches.find((item) => item.id === branchId)
    if (!branch) return

    const next = branch.status === "active" ? "inactive" : "active"
    const response = await dispatch(updateAdminBranchStatusThunk({ userId, id: branchId, status: next }))

    if (updateAdminBranchStatusThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the branch status.")
    }
  }

  const deleteBranch = async (branch: HospitalBranch) => {
    if (!(await confirmAction(`Delete the ${branch.name} branch?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteAdminBranchThunk({ userId, id: branch.id }))

    if (deleteAdminBranchThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the branch.")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-admin-muted">{branches.length} branches</p>
        {!form.isOpen && (
          <button type="button" onClick={() => dispatch(openAddForm())} className={`${adminViewButtonClass} flex items-center gap-1`}>
            <Plus size={14} /> Add branch
          </button>
        )}
      </div>

      {form.isOpen && (
        <BranchForm key={editing?.id ?? "new"} branch={editing} onSave={saveBranch} onCancel={() => dispatch(closeForm())} />
      )}

      {branches.length === 0 ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>No branches yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {branches.map((branch) => (
            <BranchCard key={branch.id} branch={branch} onEdit={openEdit} onDelete={deleteBranch} onToggleStatus={toggleStatus} />
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminHospitalBranchesTab
