import { ReceiptText } from "lucide-react"
import PatientStatusBadge from "./PatientStatusBadge"
import { patientCardClass, patientOutlineButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientPaymentHistoryStatusStyles } from "../../constants/patientConstants/patientCare.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { hasReceipt, toDateOnly } from "../../services/helper/patientHelper/patientCare.helper"
import type { PatientPaymentCardProps } from "../../types/interface/patientInterface/PatientPayment.interface"

// CHANGED: new file, one payment in the Payments list
const PatientPaymentCard = ({ payment, receiptLoading, onViewReceipt }: PatientPaymentCardProps) => {
  return (
    <div className={`${patientCardClass} flex flex-col gap-3`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold text-patient-navy">{payment.doctor ? payment.doctor.name : "Doctor removed"}</p>
          <p className="truncate text-sm text-patient-muted">
            {payment.doctor?.specialisation} {payment.chamber ? `· ${payment.chamber.name}` : ""}
          </p>
        </div>
        <PatientStatusBadge style={patientPaymentHistoryStatusStyles[payment.status]} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <p className="text-patient-muted">
          Appointment
          <span className="block font-semibold text-patient-navy">
            {payment.appointment ? `${formatPatientDate(payment.appointment.date)}, ${payment.appointment.time}` : "—"}
          </span>
        </p>
        <p className="text-patient-muted">
          Paid on
          <span className="block font-semibold text-patient-navy">{formatPatientDate(toDateOnly(payment.createdAt))}</span>
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-patient-border pt-3">
        <p className="text-lg font-extrabold text-patient-navy">₹{payment.amount}</p>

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
