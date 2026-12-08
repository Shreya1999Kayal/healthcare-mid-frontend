import type { FormEvent } from "react"
import { toast } from "sonner"
import { X } from "lucide-react"
import { hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { emergencyRequestTypeLabel } from "../../constants/patientConstants/patientEmergencyRequest.constants"
import { getBedCategoryLabel } from "../../services/helper/patientHelper/patientEmergency.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getAmbulancesThunk, getWardsThunk } from "../../store/slice/hospital.slice"
import {
  changeHospitalEmergencyRequestStatusThunk,
  closeAcceptDialog,
  setAcceptDialogField,
} from "../../store/slice/hospitalEmergencyRequest.slice"
import type { AcceptDialogField } from "../../types/type/hospitalType/HospitalEmergencyRequest.type"

// CHANGED: new file - Accept: pick the ambulance (ambulance request) or the ward (bed request)
const EmergencyAcceptDialog = () => {
  const dispatch = useAppDispatch()
  const { acceptDialog, requests, isSaving } = useAppSelector((state) => state.hospitalEmergencyRequest)
  const { ambulances, wards } = useAppSelector((state) => state.hospital) // loaded by useHospitalEmergency
  const request = requests.find((item) => item.id === acceptDialog.requestId)

  if (!acceptDialog.open || !request) return null

  const freeAmbulances = ambulances.filter((item) => item.status === "available")
  const matchingWards = wards.filter((ward) => ward.category === request.bedCategory && ward.occupied < ward.total)

  const setField = (name: AcceptDialogField, value: string) => dispatch(setAcceptDialogField({ name, value }))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (request.type === "ambulance" && !acceptDialog.ambulanceId) {
      toast.error("Pick an ambulance to send.")
      return
    }
    if (request.type === "bed" && !acceptDialog.wardId) {
      toast.error("Pick a ward to hold the bed in.")
      return
    }

    const response = await dispatch(
      changeHospitalEmergencyRequestStatusThunk({
        id: request.id,
        status: "accepted",
        ambulanceId: acceptDialog.ambulanceId,
        wardId: acceptDialog.wardId,
        hospitalNote: acceptDialog.hospitalNote.trim(),
      }),
    )

    if (changeHospitalEmergencyRequestStatusThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getAmbulancesThunk()) // ambulance now on duty
      dispatch(getWardsThunk()) // one bed held
    } else {
      toast.error(response.payload?.message ?? "Could not accept.")
    }
  }

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-hospital-navy">Accept {emergencyRequestTypeLabel[request.type].toLowerCase()}</h2>
            <p className="text-sm text-hospital-muted">{request.patientName}</p>
          </div>
          <button type="button" onClick={() => dispatch(closeAcceptDialog())} aria-label="Close" className="text-hospital-muted">
            <X size={20} />
          </button>
        </div>

        {request.type === "ambulance" && (
          <label className="flex flex-col gap-1 text-sm font-semibold text-hospital-navy">
            Send ambulance
            <select value={acceptDialog.ambulanceId} onChange={(e) => setField("ambulanceId", e.target.value)} className={hospitalFieldClass}>
              <option value="">Pick an ambulance</option>
              {freeAmbulances.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.vehicleNo} · {item.driver}
                </option>
              ))}
            </select>
            {freeAmbulances.length === 0 && <span className="text-xs text-red-600">No ambulance is free. Reject or free one first.</span>}
          </label>
        )}

        {request.type === "bed" && (
          <label className="flex flex-col gap-1 text-sm font-semibold text-hospital-navy">
            Hold a {getBedCategoryLabel(request.bedCategory)} bed in
            <select value={acceptDialog.wardId} onChange={(e) => setField("wardId", e.target.value)} className={hospitalFieldClass}>
              <option value="">Pick a ward</option>
              {matchingWards.map((ward) => (
                <option key={ward.id} value={ward.id}>
                  {ward.name} ({ward.total - ward.occupied} free)
                </option>
              ))}
            </select>
            {matchingWards.length === 0 && <span className="text-xs text-red-600">No free bed of this type.</span>}
          </label>
        )}

        <label className="flex flex-col gap-1 text-sm font-semibold text-hospital-navy">
          Note to patient (optional)
          <input
            maxLength={200}
            value={acceptDialog.hospitalNote}
            onChange={(e) => setField("hospitalNote", e.target.value)}
            placeholder="e.g. Ambulance leaves in 5 min"
            className={hospitalFieldClass}
          />
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex-1 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Accept"}
          </button>
          <button
            type="button"
            onClick={() => dispatch(closeAcceptDialog())}
            className="rounded-md border border-hospital-border px-4 py-2 text-sm font-semibold text-hospital-navy"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default EmergencyAcceptDialog
