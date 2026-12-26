import { HeartPulse, Printer, X } from "lucide-react"
import { patientOutlineButtonClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientPaymentHistoryStatusStyles } from "../../constants/patientConstants/patientCare.constants"
import { formatPatientDate } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getRefundedAmount, toDateOnly } from "../../services/helper/patientHelper/patientCare.helper" // CHANGED
import PatientStatusBadge from "./PatientStatusBadge"
import type { PatientReceiptModalProps } from "../../types/interface/patientInterface/PatientPayment.interface"

// CHANGED: new file, payment receipt. Only .print-area is printed (rule already in index.css)
const PatientReceiptModal = ({ receipt, onClose }: PatientReceiptModalProps) => {
  const isBlood = receipt.type === "bloodRequest" // CHANGED
  const blood = receipt.bloodRequest
  const refunded = getRefundedAmount(receipt)

  // CHANGED: middle rows depend on the type
  const bloodRows = [
    { label: "Blood needed for", value: blood ? blood.patient : "—" },
    { label: "Blood", value: blood ? `${blood.group} · ${blood.units} unit(s)` : "—" },
    { label: "Hospital", value: blood ? `${blood.hospitalName}, ${blood.hospitalCity}` : "—" },
    { label: "Unit charge", value: blood ? `₹${blood.unitAmount}` : "—" },
    { label: "Provider fee", value: blood ? `₹${blood.providerAmount} (${blood.providerCount} provider(s))` : "—" },
  ]
  const appointmentRows = [
    { label: "Doctor", value: receipt.doctor ? `${receipt.doctor.name} · ${receipt.doctor.specialisation}` : "—" },
    { label: "Place", value: receipt.chamber ? `${receipt.chamber.name}, ${receipt.chamber.address}` : "—" },
    {
      label: "Appointment",
      value: receipt.appointment ? `${formatPatientDate(receipt.appointment.date)}, ${receipt.appointment.time}` : "—",
    },
  ]
  const rows = [
    { label: "Receipt no", value: receipt.receiptNo },
    { label: "Payment date", value: formatPatientDate(toDateOnly(receipt.createdAt)) },
    { label: "Patient", value: receipt.patient ? `${receipt.patient.name} (${receipt.patient.email})` : "—" },
    ...(isBlood ? bloodRows : appointmentRows),
    { label: "Razorpay payment id", value: receipt.paymentId || "—" },
    { label: "Order id", value: receipt.orderId },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex justify-end">
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 text-patient-muted hover:bg-patient-bg">
            <X size={20} />
          </button>
        </div>

        <div className="print-area flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-patient-border pb-3">
            <div className="flex items-center gap-2">
              <HeartPulse size={24} className="text-patient-primary" />
              <span className="text-xl font-extrabold text-patient-navy">Seva</span>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-patient-navy">Payment receipt</p>
              <PatientStatusBadge style={patientPaymentHistoryStatusStyles[receipt.status]} />
            </div>
          </div>

          <table className="w-full text-left text-sm">
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-patient-border/60 last:border-0">
                  <td className="py-2 pr-3 text-patient-muted">{row.label}</td>
                  <td className="py-2 font-semibold text-patient-navy">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex items-center justify-between rounded-md bg-patient-bg px-4 py-3">
            <span className="font-semibold text-patient-navy">{isBlood ? "Blood request payment" : "Consultation fee"}</span>
            <span className="text-xl font-extrabold text-patient-navy">₹{receipt.amount}</span>
          </div>

          {/* refunded -> say so on the receipt */}
          {receipt.status === "refunded" && (
            <p className="rounded-md bg-sky-50 px-3 py-2 text-sm text-sky-700">
              This amount was refunded to your original payment method.
            </p>
          )}

          {/* CHANGED: part refund of a blood payment */}
          {receipt.status === "paid" && refunded > 0 && (
            <p className="rounded-md bg-sky-50 px-3 py-2 text-sm text-sky-700">
              Refunded: ₹{refunded} · Net paid: ₹{receipt.amount - refunded}
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className={patientOutlineButtonClass}>
            Close
          </button>
          <button type="button" onClick={() => window.print()} className={patientPrimaryButtonClass}>
            <Printer size={16} /> Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  )
}

export default PatientReceiptModal
