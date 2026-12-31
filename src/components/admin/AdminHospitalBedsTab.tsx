import { Plus } from "lucide-react"
import { toast } from "sonner"
import WardCard from "../hospital/WardCard"
import WardForm from "../hospital/WardForm"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { adminViewButtonClass } from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  changeAdminWardOccupiedThunk,
  closeForm,
  deleteAdminWardThunk,
  openAddForm,
  openEditForm,
  saveAdminWardThunk,
} from "../../store/slice/adminHospitalDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { HospitalWard, WardFormValues } from "../../types/type/hospitalType/HospitalBed.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: new file. Beds and ICU tab: same WardCard / WardForm as the hospital page, admin API
const AdminHospitalBedsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { wards, form, details } = useAppSelector((state) => state.adminHospitalDetails) // CHANGED: details

  const editing = wards.find((ward) => ward.id === form.editId)

  // CHANGED: same limit as the hospital page
  const usedBeds = wards.reduce((sum, ward) => sum + ward.total, 0)
  const bedsLeft = (details?.totalBeds ?? 0) - usedBeds + (editing?.total ?? 0)

  const openEdit = (ward: HospitalWard) => {
    dispatch(openEditForm(ward.id))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const saveWard = async (values: WardFormValues) => {
    const response = await dispatch(saveAdminWardThunk({ userId, id: editing?.id, values }))

    if (saveAdminWardThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(closeForm())
    } else {
      toast.error(response.payload?.message ?? "Could not save the ward.")
    }
  }

  // +1 admit, -1 discharge
  const changeOccupied = async (wardId: string, change: number) => {
    const response = await dispatch(changeAdminWardOccupiedThunk({ userId, id: wardId, change }))

    if (changeAdminWardOccupiedThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not update the beds.")
    }
  }

  const deleteWard = async (ward: HospitalWard) => {
    if (!(await confirmAction(`Delete ${ward.name}?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteAdminWardThunk({ userId, id: ward.id }))

    if (deleteAdminWardThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the ward.")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-admin-muted">{wards.length} wards</p>
        {!form.isOpen && (
          <button type="button" onClick={() => dispatch(openAddForm())} className={`${adminViewButtonClass} flex items-center gap-1`}>
            <Plus size={14} /> Add ward
          </button>
        )}
      </div>

      {/* CHANGED: bedsLeft */}
      {form.isOpen && <WardForm key={editing?.id ?? "new"} ward={editing} bedsLeft={bedsLeft} onSave={saveWard} onCancel={() => dispatch(closeForm())} />}

      {wards.length === 0 ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>No wards yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {wards.map((ward) => (
            <WardCard key={ward.id} ward={ward} onEdit={openEdit} onDelete={deleteWard} onChangeOccupied={changeOccupied} />
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminHospitalBedsTab
