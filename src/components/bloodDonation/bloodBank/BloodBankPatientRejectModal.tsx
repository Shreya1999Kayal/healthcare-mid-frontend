import { useRef } from "react"
import type { FormEvent } from "react"
import BloodBankFormField from "./BloodBankFormField"
import {
  bloodBankCardClass,
  bloodBankFieldClass,
  outlineButtonClass,
  primaryButtonClass,
} from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { unitsLabel } from "../../../services/helper/blood/bloodBankHelper/bloodBankRequest.helper"
import type { BloodBankPatientRejectModalProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankRequest.interface"

// CHANGED: new file, reject a patient request with a reason (patient gets ₹20 back)
const BloodBankPatientRejectModal = ({ request, onConfirm, onClose }: BloodBankPatientRejectModalProps) => {
  const isAccepted = request.status === "accepted" // CHANGED: the popup is used for reject and for cancel
  const reasonRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const reason = reasonRef.current?.value.trim() ?? ""
    if (reason) onConfirm(reason)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <form onSubmit={handleSubmit} className={`${bloodBankCardClass} flex w-full max-w-md flex-col gap-4`}>
        <div>
          <h2 className="text-lg font-bold text-blood-navy">{isAccepted ? "Can't deliver this request" : "Reject patient request"} {/* CHANGED */}</h2>
          <p className="text-sm text-blood-muted">
            {unitsLabel(request.units)} of {request.group} for {request.patient}
          </p>
        </div>

        <BloodBankFormField label="Reason" required>
          <textarea
            ref={reasonRef}
            required
            rows={3}
            placeholder="e.g. Not enough O- units right now"
            className={`${bloodBankFieldClass} w-full`}
          />
        </BloodBankFormField>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className={primaryButtonClass}>
            {isAccepted ? "Cancel request" : "Reject request"} {/* CHANGED */}
          </button>
          <button type="button" onClick={onClose} className={outlineButtonClass}>
            Go back {/* CHANGED */}
          </button>
        </div>
      </form>
    </div>
  )
}

export default BloodBankPatientRejectModal
