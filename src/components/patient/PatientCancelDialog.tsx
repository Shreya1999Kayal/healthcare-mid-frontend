import {
  patientCardClass,
  patientDangerButtonClass,
  patientFieldClass,
  patientOutlineButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { setCancelReason } from "../../store/slice/patientAppointment.slice"
import type { PatientCancelDialogProps } from "../../types/interface/patientInterface/PatientDashboard.interface"

// CHANGED: new file, replaces window.confirm (reason goes to the doctor)
const PatientCancelDialog = ({ appointment, onConfirm, onClose }: PatientCancelDialogProps) => {
  const dispatch = useAppDispatch()
  const { cancelReason, isActionLoading } = useAppSelector((state) => state.patientAppointment)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className={`${patientCardClass} flex w-full max-w-md flex-col gap-4`}>
        <div>
          <h2 className="text-lg font-bold text-patient-navy">Cancel appointment?</h2>
          <p className="text-sm text-patient-muted">
            {appointment.doctor ? appointment.doctor.name : "Doctor"} · {formatPatientDate(appointment.date)} at{" "}
            {appointment.time}
          </p>
        </div>

        <label className="flex flex-col gap-1 text-sm font-semibold text-patient-navy">
          Reason (optional)
          <textarea
            rows={3}
            maxLength={200}
            value={cancelReason}
            onChange={(e) => dispatch(setCancelReason(e.target.value))}
            placeholder="Example: feeling better now"
            className={patientFieldClass}
          />
        </label>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={patientOutlineButtonClass}>
            Keep it
          </button>
          <button type="button" disabled={isActionLoading} onClick={onConfirm} className={patientDangerButtonClass}>
            {isActionLoading ? "Cancelling..." : "Yes, cancel"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default PatientCancelDialog
