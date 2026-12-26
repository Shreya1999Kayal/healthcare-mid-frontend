import { Plus } from "lucide-react"
import { toast } from "sonner"
import DepartmentCard from "../hospital/DepartmentCard"
import DepartmentForm from "../hospital/DepartmentForm"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { adminViewButtonClass } from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  closeForm,
  deleteAdminDepartmentThunk,
  openAddForm,
  openEditForm,
  saveAdminDepartmentThunk,
  updateAdminDepartmentStatusThunk,
} from "../../store/slice/adminHospitalDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { DepartmentFormValues, HospitalDepartment } from "../../types/type/hospitalType/HospitalDepartment.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: new file. Departments tab: same DepartmentCard / DepartmentForm as the hospital page, admin API
const AdminHospitalDepartmentsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { departments, form } = useAppSelector((state) => state.adminHospitalDetails)

  const editing = departments.find((department) => department.id === form.editId)

  const openEdit = (department: HospitalDepartment) => {
    dispatch(openEditForm(department.id))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const saveDepartment = async (values: DepartmentFormValues) => {
    const response = await dispatch(saveAdminDepartmentThunk({ userId, id: editing?.id, values }))

    if (saveAdminDepartmentThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(closeForm())
    } else {
      toast.error(response.payload?.message ?? "Could not save the department.")
    }
  }

  const toggleStatus = async (departmentId: string) => {
    const department = departments.find((item) => item.id === departmentId)
    if (!department) return

    const next = department.status === "open" ? "closed" : "open"
    const response = await dispatch(updateAdminDepartmentStatusThunk({ userId, id: departmentId, status: next }))

    if (updateAdminDepartmentStatusThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the department status.")
    }
  }

  const deleteDepartment = async (department: HospitalDepartment) => {
    if (!(await confirmAction(`Delete the ${department.name} department?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteAdminDepartmentThunk({ userId, id: department.id }))

    if (deleteAdminDepartmentThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the department.")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-admin-muted">{departments.length} departments</p>
        {!form.isOpen && (
          <button type="button" onClick={() => dispatch(openAddForm())} className={`${adminViewButtonClass} flex items-center gap-1`}>
            <Plus size={14} /> Add department
          </button>
        )}
      </div>

      {form.isOpen && (
        <DepartmentForm
          key={editing?.id ?? "new"}
          department={editing}
          departments={departments}
          onSave={saveDepartment}
          onCancel={() => dispatch(closeForm())}
        />
      )}

      {departments.length === 0 ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>No departments yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((department) => (
            <DepartmentCard
              key={department.id}
              department={department}
              onEdit={openEdit}
              onDelete={deleteDepartment}
              onToggleStatus={toggleStatus}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminHospitalDepartmentsTab
