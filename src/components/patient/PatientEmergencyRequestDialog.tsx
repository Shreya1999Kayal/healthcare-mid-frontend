import type { FormEvent } from "react"
import { toast } from "sonner"
import { X } from "lucide-react"
import {
  patientFieldClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { emergencyDialogHint, emergencyDialogTitle } from "../../constants/patientConstants/patientEmergencyRequest.constants"
import { getBedCategoryLabel } from "../../services/helper/patientHelper/patientEmergency.helper"
import { getCurrentLocation } from "../../services/helper/common/location.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  closeEmergencyDialog,
  createEmergencyRequestThunk,
  setEmergencyDialogField,
  setPatientLocation,
} from "../../store/slice/patientEmergencyRequest.slice"
import type { EmergencyDialogField } from "../../types/type/patientType/PatientEmergencyRequest.type"

// CHANGED: new file - one dialog for Request ambulance / I'm coming / Book bed (values in Redux, no useState)
const PatientEmergencyRequestDialog = () => {
  const dispatch = useAppDispatch()
  const { dialog, isSending, patientLocation } = useAppSelector((state) => state.patientEmergencyRequest)

  if (!dialog.open) return null

  const setField = (name: EmergencyDialogField, value: string) => dispatch(setEmergencyDialogField({ name, value }))

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // fresh location: ambulance must have it, the others send it if allowed
    const { location, error } = await getCurrentLocation()
    if (location) dispatch(setPatientLocation(location))
    if (dialog.type === "ambulance" && !location) {
      toast.error(error)
      return
    }
    const point = location ?? patientLocation

    const response = await dispatch(
      createEmergencyRequestThunk({
        hospitalId: dialog.hospitalId,
        branchId: dialog.branchId,
        type: dialog.type,
        bedCategory: dialog.type === "bed" ? dialog.bedCategory : undefined,
        etaMinutes: dialog.type === "arrival" && dialog.etaMinutes ? Number(dialog.etaMinutes) : null,
        note: dialog.note.trim(),
        lat: point ? point.lat : null,
        lng: point ? point.lng : null,
      }),
    )

    if (createEmergencyRequestThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not send the request.")
    }
  }

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-patient-navy">{emergencyDialogTitle[dialog.type]}</h2>
            <p className="text-sm text-patient-muted">{dialog.hospitalName}</p>
          </div>
          <button type="button" onClick={() => dispatch(closeEmergencyDialog())} aria-label="Close" className="text-patient-muted">
            <X size={20} />
          </button>
        </div>

        <p className="rounded-md bg-patient-bg px-3 py-2 text-xs text-patient-muted">{emergencyDialogHint[dialog.type]}</p>

        {/* branch: only when there is a choice */}
        {dialog.branchOptions.length > 1 && (
          <label className="flex flex-col gap-1 text-sm font-semibold text-patient-navy">
            ER branch
            <select value={dialog.branchId} onChange={(e) => setField("branchId", e.target.value)} className={patientFieldClass}>
              {dialog.branchOptions.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {dialog.type === "bed" && (
          <label className="flex flex-col gap-1 text-sm font-semibold text-patient-navy">
            Bed type
            <select value={dialog.bedCategory} onChange={(e) => setField("bedCategory", e.target.value)} className={patientFieldClass}>
              {dialog.bedOptions.map((bed) => (
                <option key={bed.category} value={bed.category}>
                  {getBedCategoryLabel(bed.category)} ({bed.free} free)
                </option>
              ))}
            </select>
          </label>
        )}

        {dialog.type === "arrival" && (
          <label className="flex flex-col gap-1 text-sm font-semibold text-patient-navy">
            Reaching in (minutes)
            <input
              type="number"
              min={0}
              max={300}
              value={dialog.etaMinutes}
              onChange={(e) => setField("etaMinutes", e.target.value)}
              placeholder="e.g. 15"
              className={patientFieldClass}
            />
          </label>
        )}

        <label className="flex flex-col gap-1 text-sm font-semibold text-patient-navy">
          What happened? (optional)
          <textarea
            rows={3}
            maxLength={200}
            value={dialog.note}
            onChange={(e) => setField("note", e.target.value)}
            placeholder="e.g. Chest pain, 60 years old"
            className={patientFieldClass}
          />
        </label>

        <div className="flex gap-2">
          <button type="submit" disabled={isSending} className={`${patientPrimaryButtonClass} flex-1`}>
            {isSending ? "Sending..." : "Send"}
          </button>
          <button type="button" onClick={() => dispatch(closeEmergencyDialog())} className={patientOutlineButtonClass}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default PatientEmergencyRequestDialog
