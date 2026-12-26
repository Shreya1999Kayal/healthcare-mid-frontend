import { Plus } from "lucide-react"
import { toast } from "sonner"
import AmbulanceCard from "../hospital/AmbulanceCard"
import AmbulanceForm from "../hospital/AmbulanceForm"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { adminViewButtonClass } from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  changeAdminAmbulanceStatusThunk,
  closeForm,
  completeAdminAmbulanceTripThunk,
  deleteAdminAmbulanceThunk,
  dispatchAdminAmbulanceThunk,
  openAddForm,
  openEditForm,
  saveAdminAmbulanceThunk,
} from "../../store/slice/adminHospitalDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import type {
  AmbulanceFormValues,
  AmbulanceTripValues,
  AmbulanceVehicle,
} from "../../types/type/hospitalType/HospitalAmbulance.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: new file. Ambulances tab: same AmbulanceCard / AmbulanceForm as the hospital page, admin API
const AdminHospitalAmbulancesTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { ambulances, form } = useAppSelector((state) => state.adminHospitalDetails)

  const editing = ambulances.find((item) => item.id === form.editId)
  const countByStatus = (status: AmbulanceVehicle["status"]) => ambulances.filter((item) => item.status === status).length

  const openEdit = (ambulance: AmbulanceVehicle) => {
    dispatch(openEditForm(ambulance.id))
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const saveAmbulance = async (values: AmbulanceFormValues) => {
    const response = await dispatch(saveAdminAmbulanceThunk({ userId, id: editing?.id, values }))

    if (saveAdminAmbulanceThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(closeForm())
    } else {
      toast.error(response.payload?.message ?? "Could not save the ambulance.")
    }
  }

  // available -> on-duty
  const dispatchAmbulance = async (ambulanceId: string, trip: AmbulanceTripValues) => {
    const response = await dispatch(dispatchAdminAmbulanceThunk({ userId, id: ambulanceId, trip }))

    if (dispatchAdminAmbulanceThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not send the ambulance.")
    }
  }

  // on-duty -> available
  const completeTrip = async (ambulanceId: string) => {
    const response = await dispatch(completeAdminAmbulanceTripThunk({ userId, id: ambulanceId }))

    if (completeAdminAmbulanceTripThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not complete the trip.")
    }
  }

  // available <-> maintenance
  const toggleMaintenance = async (ambulanceId: string) => {
    const current = ambulances.find((item) => item.id === ambulanceId)
    if (!current) return

    const status = current.status === "maintenance" ? "available" : "maintenance"
    const response = await dispatch(changeAdminAmbulanceStatusThunk({ userId, id: ambulanceId, status }))

    if (changeAdminAmbulanceStatusThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the status.")
    }
  }

  const deleteAmbulance = async (ambulance: AmbulanceVehicle) => {
    if (!(await confirmAction(`Delete ambulance ${ambulance.vehicleNo}?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteAdminAmbulanceThunk({ userId, id: ambulance.id }))

    if (deleteAdminAmbulanceThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the ambulance.")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-admin-muted">
          {ambulances.length} ambulances · {countByStatus("available")} available · {countByStatus("on-duty")} on duty ·{" "}
          {countByStatus("maintenance")} in maintenance
        </p>
        {!form.isOpen && (
          <button type="button" onClick={() => dispatch(openAddForm())} className={`${adminViewButtonClass} flex items-center gap-1`}>
            <Plus size={14} /> Add ambulance
          </button>
        )}
      </div>

      {form.isOpen && (
        <AmbulanceForm
          key={editing?.id ?? "new"}
          ambulance={editing}
          ambulances={ambulances}
          onSave={saveAmbulance}
          onCancel={() => dispatch(closeForm())}
        />
      )}

      {ambulances.length === 0 ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>No ambulances yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {ambulances.map((ambulance) => (
            <AmbulanceCard
              key={ambulance.id}
              ambulance={ambulance}
              onDispatch={dispatchAmbulance}
              onCompleteTrip={completeTrip}
              onToggleMaintenance={toggleMaintenance}
              onEdit={openEdit}
              onDelete={deleteAmbulance}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminHospitalAmbulancesTab
