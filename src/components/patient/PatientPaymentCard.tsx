import { ReceiptText } from "lucide-react"
import PatientStatusBadge from "./PatientStatusBadge"
import { patientCardClass, patientOutlineButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientPaymentHistoryStatusStyles } from "../../constants/patientConstants/patientCare.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getRefundedAmount, hasReceipt, toDateOnly } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import type { PatientPaymentCardProps } from "../../types/interface/patientInterface/PatientPayment.interface"

// CHANGED: new file, one payment in the Payments list
const PatientPaymentCard = ({ payment, receiptLoading, onViewReceipt }: PatientPaymentCardProps) => {
  // CHANGED: text depends on the payment type
  const isBlood = payment.type === "bloodRequest"
  const blood = payment.bloodRequest
  const refunded = getRefundedAmount(payment)

  const title = isBlood ? "Blood request" : payment.doctor ? payment.doctor.name : "Doctor removed"
  const subtitle = isBlood
    ? blood
      ? `${blood.group} · ${blood.units} unit(s) · ${blood.hospitalName}`
      : "Request removed"
    : `${payment.doctor?.specialisation ?? ""} ${payment.chamber ? `· ${payment.chamber.name}` : ""}`

  return (
    <div className={`${patientCardClass} flex flex-col gap-3`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold text-patient-navy">{title}</p>
          <p className="truncate text-sm text-patient-muted">{subtitle}</p>
        </div>
        <PatientStatusBadge style={patientPaymentHistoryStatusStyles[payment.status]} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <p className="text-patient-muted">
          {isBlood ? "Sent to" : "Appointment"}
          <span className="block font-semibold text-patient-navy">
            {isBlood
              ? blood ? `${blood.providerCount} provider(s)` : "—"
              : payment.appointment
                ? `${formatPatientDate(payment.appointment.date)}, ${payment.appointment.time}`
                : "—"}
          </span>
        </p>
        <p className="text-patient-muted">
          Paid on
          <span className="block font-semibold text-patient-navy">{formatPatientDate(toDateOnly(payment.createdAt))}</span>
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-patient-border pt-3">
        <div>
          <p className="text-lg font-extrabold text-patient-navy">₹{payment.amount}</p>
          {refunded > 0 && <p className="text-xs font-semibold text-sky-700">₹{refunded} refunded</p>}
        </div>

        {/* receipt only for paid / refunded */}
        {hasReceipt(payment) && (
          <button
            type="button"
            disabled={receiptLoading}
            onClick={() => onViewReceipt(payment.id)}
            className={patientOutlineButtonClass}
          >
            <ReceiptText size={16} /> {receiptLoading ? "Loading..." : "Receipt"}
          </button>
        )}
      </div>
    </div>
  )
}

export default PatientPaymentCard
