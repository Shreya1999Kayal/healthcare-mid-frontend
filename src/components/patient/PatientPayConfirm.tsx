import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { CalendarClock, IndianRupee, MapPin, Stethoscope } from "lucide-react"
import {
  patientCardClass,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { PATIENT_THEME_COLOR } from "../../constants/patientConstants/patientCare.constants"
import { formatPatientDate, patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { formatPatientFee } from "../../services/helper/patientHelper/patientDoctor.helper"
import { getPaymentOrderFromResponse } from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  backToSlotStep,
  createPaymentOrderThunk,
  reportPaymentFailedThunk,
  resetPayment,
  setPaymentError,
  verifyPaymentThunk,
} from "../../store/slice/patientPayment.slice"
import type { PatientPayConfirmProps } from "../../types/interface/patientInterface/PatientPayment.interface"
import type { PatientPaymentOrder } from "../../types/type/patientType/PatientPayment.type"

// CHANGED: new file, step 3 Confirm and Pay (no useState)
const PatientPayConfirm = ({ doctorId, doctor, chamber, date, patient }: PatientPayConfirmProps) => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { selectedTime, reason, loading, status, error } = useAppSelector((state) => state.patientPayment)

  const isBusy = loading || status === "paying" || status === "verifying"

  // booked -> toast, clear, go to My Appointments
  const finishBooking = (message: string) => {
    toast.success(message)
    dispatch(resetPayment())
    navigate(patientPath("appointments", patient.id))
  }

  const openRazorpay = (order: PatientPaymentOrder) => {
    // script did not load -> free the slot again
    if (!window.Razorpay) {
      dispatch(setPaymentError("Payment window could not load. Check your internet and try again."))
      dispatch(reportPaymentFailedThunk(order.orderId))
      return
    }

    const razorpay = new window.Razorpay({
      key: order.keyId,
      amount: order.amount, // paise, from backend
      currency: order.currency,
      order_id: order.orderId,
      name: "Seva",
      description: `Appointment with Dr. ${doctor.name}`,
      prefill: {
        name: patient.profile.name,
        email: patient.profile.email,
        contact: patient.profile.phone,
      },
      theme: { color: PATIENT_THEME_COLOR },

      // row 6: paid -> backend checks signature
      handler: async (response) => {
        const result = await dispatch(verifyPaymentThunk(response))
        if (verifyPaymentThunk.fulfilled.match(result)) {
          finishBooking(result.payload.message)
        }
      },

      // row 7: window closed without paying -> free the slot
      modal: {
        ondismiss: () => {
          dispatch(reportPaymentFailedThunk(order.orderId))
        },
      },
    })

    // row 7: card declined etc. Window stays open so patient can retry; only show the reason
    razorpay.on("payment.failed", (response) => {
      dispatch(setPaymentError(response.error.description || "Payment failed. Please try again."))
    })

    razorpay.open()
  }

  // row 4-5: Pay / Retry
  const payNow = async () => {
    const result = await dispatch(
      createPaymentOrderThunk({ doctorId, chamberId: chamber.id, date, time: selectedTime, reason: reason.trim() }),
    )
    if (!createPaymentOrderThunk.fulfilled.match(result)) return // error shows below

    const order = getPaymentOrderFromResponse(result.payload)
    if (order.free) {
      finishBooking(result.payload.message) // fee 0 -> booked, no Razorpay
      return
    }
    openRazorpay(order)
  }

  return (
    <div className={`${patientCardClass} flex flex-col gap-4`}>
      <h2 className="text-lg font-bold text-patient-navy">Confirm and pay</h2>

      <div className="flex flex-col gap-2 rounded-md bg-patient-bg px-4 py-3 text-sm text-patient-navy">
        <p className="flex items-center gap-2">
          <Stethoscope size={16} className="text-patient-primary" /> Dr. {doctor.name} · {doctor.specialisation}
        </p>
        <p className="flex items-center gap-2">
          <MapPin size={16} className="text-patient-primary" />
          {chamber.name}
          {chamber.address && `, ${chamber.address}`}
          {chamber.room && ` · Room ${chamber.room}`}
        </p>
        <p className="flex items-center gap-2">
          <CalendarClock size={16} className="text-patient-primary" /> {formatPatientDate(date)} at {selectedTime}
        </p>
        <p className="flex items-center gap-2 font-semibold">
          <IndianRupee size={16} className="text-patient-primary" /> Fee {formatPatientFee(chamber.fee)}
        </p>
        {reason.trim() && <p className="text-patient-muted">Reason: {reason.trim()}</p>}
      </div>

      {status === "verifying" && <p className="text-sm text-patient-muted">Checking your payment...</p>}
      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

      <div className="flex justify-end gap-3">
        <button type="button" disabled={isBusy} onClick={() => dispatch(backToSlotStep())} className={patientOutlineButtonClass}>
          Back
        </button>
        <button type="button" disabled={isBusy} onClick={payNow} className={patientPrimaryButtonClass}>
          {isBusy ? "Please wait..." : status === "failed" ? "Retry" : chamber.fee === 0 ? "Book now" : `Pay ${formatPatientFee(chamber.fee)}`}
        </button>
      </div>
    </div>
  )
}

export default PatientPayConfirm
