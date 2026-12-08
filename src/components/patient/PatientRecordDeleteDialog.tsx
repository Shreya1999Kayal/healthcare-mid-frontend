import {
  patientCardClass,
  patientDangerButtonClass,
  patientOutlineButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { useAppSelector } from "../../hooks/useRedux"
import type { PatientRecordDeleteDialogProps } from "../../types/interface/patientInterface/PatientMedicalRecord.interface"

// CHANGED: new file, confirm before delete (same look as PatientCancelDialog)
const PatientRecordDeleteDialog = ({ record, onConfirm, onClose }: PatientRecordDeleteDialogProps) => {
  const { isDeleting } = useAppSelector((state) => state.patientMedicalRecord)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className={`${patientCardClass} flex w-full max-w-md flex-col gap-4`}>
        <div>
          <h2 className="text-lg font-bold text-patient-navy">Delete this record?</h2>
          <p className="text-sm text-patient-muted">
            {record.title} · {formatPatientDate(record.recordDate)}
          </p>
          <p className="mt-2 text-sm text-red-600">The file is removed too. This can't be undone.</p>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={patientOutlineButtonClass}>
            Keep it
          </button>
          <button type="button" disabled={isDeleting} onClick={onConfirm} className={patientDangerButtonClass}>
            {isDeleting ? "Deleting..." : "Yes, delete"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default PatientRecordDeleteDialog
