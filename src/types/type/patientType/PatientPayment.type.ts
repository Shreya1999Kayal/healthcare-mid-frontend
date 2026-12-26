// CHANGED: new file, booking payment + Razorpay Checkout types

export type PatientBookingStep = 1 | 2 | 3 // 1 chamber/date, 2 slot/reason, 3 confirm and pay

export type PatientPaymentStatus = "idle" | "creating" | "paying" | "verifying" | "success" | "failed"

// POST /create-order body (fee is NOT sent, backend takes it from the chamber)
export type PatientCreateOrderValues = {
  doctorId: string
  chamberId: string
  date: string
  time: string
  reason: string
}

// create-order data from the backend
export type PatientPaymentOrder = {
  free: boolean
  orderId: string
  amount: number // paise
  currency: string
  keyId: string
  appointmentId: string
}

// what Razorpay gives the handler (same names the backend validator expects)
export type RazorpaySuccessResponse = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

export type RazorpayFailedResponse = {
  error: { description: string }
}

export type RazorpayOptions = {
  key: string
  amount: number
  currency: string
  order_id: string
  name: string
  description: string
  prefill: { name: string; email: string; contact: string }
  theme: { color: string }
  handler: (response: RazorpaySuccessResponse) => void
  modal: { ondismiss: () => void }
}

export type RazorpayInstance = {
  open: () => void
  on: (event: "payment.failed", callback: (response: RazorpayFailedResponse) => void) => void
}

// window.Razorpay comes from the script in index.html
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance
  }
}

// CHANGED: Payments sidebar section (history + receipt)
export type PatientPaymentHistoryStatus = "created" | "paid" | "failed" | "refunded"

export type PatientPaymentTab = "all" | "paid" | "refunded" | "failed"

// CHANGED: new
export type PatientPaymentBloodRequest = {
  patient: string
  group: string
  units: number
  hospitalName: string
  hospitalCity: string
  unitAmount: number
  providerAmount: number
  providerCount: number
}

// same shape as backend toPaymentData
export type PatientPaymentHistoryItem = {
  id: string
  receiptNo: string
  amount: number // ₹ (not paise)
  status: PatientPaymentHistoryStatus
  orderId: string
  paymentId: string
  createdAt: string
  updatedAt: string
  appointment: { id: string; date: string; time: string } | null
  chamber: { name: string; address: string } | null
  doctor: { name: string; specialisation: string } | null
  patient: { name: string; email: string } | null
  type: "appointment" | "bloodRequest" // CHANGED
  refundedAmount: number // CHANGED: ₹ refunded so far
  bloodRequest: PatientPaymentBloodRequest | null // CHANGED
}

export type PatientPaymentTotals = {
  paidAmount: number
  paidCount: number
  refundedAmount: number
  failedCount: number
}
