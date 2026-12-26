import { useEffect } from "react"
import PatientPaymentCard from "../../components/patient/PatientPaymentCard"
import PatientReceiptModal from "../../components/patient/PatientReceiptModal"
import { patientCardClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientPaymentTabs } from "../../constants/patientConstants/patientCare.constants"
import { filterPaymentsByTab, getPaymentTotals } from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  closePaymentReceipt,
  getMyPaymentsThunk,
  getPaymentReceiptThunk,
  setPaymentTab,
} from "../../store/slice/patientPaymentHistory.slice"

// CHANGED: new file, Payments sidebar section (history + receipt), same layout as PatientFollowUps
const PatientPayments = () => {
  const dispatch = useAppDispatch()
  const { payments, isLoading, error, tab, receipt, receiptLoadingId } = useAppSelector(
    (state) => state.patientPaymentHistory,
  )

  // fresh list every time (a new booking may have been paid)
  useEffect(() => {
    dispatch(getMyPaymentsThunk())
  }, [dispatch])

  const shownPayments = filterPaymentsByTab(payments, tab)
  const totals = getPaymentTotals(payments)

  const summaryCards = [
    { label: "Total paid", value: `₹${totals.paidAmount}`, note: `${totals.paidCount} payments` },
    { label: "Refunded", value: `₹${totals.refundedAmount}`, note: "Back to your account" },
    { label: "Failed", value: String(totals.failedCount), note: "No money taken" },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Payments</h1>
        <p className="text-sm text-patient-muted">Your appointment and blood request payments.</p>
      </div>

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => (
          <div key={card.label} className={patientCardClass}>
            <p className="text-sm text-patient-muted">{card.label}</p>
            <p className="text-2xl font-extrabold text-patient-navy">{card.value}</p>
            <p className="text-xs text-patient-muted">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {patientPaymentTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setPaymentTab(option.value))}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              tab === option.value
                ? "bg-patient-primary text-white"
                : "border border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
            }`}
          >
            {option.label} ({filterPaymentsByTab(payments, option.value).length})
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>Loading payments...</p>
      ) : payments.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No payments yet.</p>
      ) : shownPayments.length === 0 ? (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>No payments here.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownPayments.map((payment) => (
            <PatientPaymentCard
              key={payment.id}
              payment={payment}
              receiptLoading={receiptLoadingId === payment.id}
              onViewReceipt={(id) => dispatch(getPaymentReceiptThunk(id))}
            />
          ))}
        </div>
      )}

      {receipt && <PatientReceiptModal receipt={receipt} onClose={() => dispatch(closePaymentReceipt())} />}
    </div>
  )
}

export default PatientPayments
