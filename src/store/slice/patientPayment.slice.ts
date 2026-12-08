import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  createPaymentOrderFns,
  reportPaymentFailedFns,
  verifyPaymentFns,
} from "../../services/api/api-function/patient.function"
import { getPaymentOrderFromResponse } from "../../services/helper/patientHelper/patientCare.helper"
import { clearPatientSelectedDoctor, setPatientDoctorChamber, setPatientDoctorDate } from "./patientDoctor.slice"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientPaymentState } from "../../types/interface/patientInterface/PatientPayment.interface"
import type { PatientCreateOrderValues, RazorpaySuccessResponse } from "../../types/type/patientType/PatientPayment.type"

// CHANGED: new file, booking steps 2-3 + Razorpay payment (category slice pattern)

const initialState: PatientPaymentState = {
  bookingStep: 1,
  selectedTime: "",
  reason: "",
  order: null,
  loading: false,
  status: "idle",
  error: "",
}

// ================= THUNKS =================

export const createPaymentOrderThunk = createAsyncThunk<ApiResponse, PatientCreateOrderValues, { rejectValue: ApiResponse }>(
  "patientPayment/createOrder",
  async (values, { rejectWithValue }) => {
    const response = await createPaymentOrderFns(values)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const verifyPaymentThunk = createAsyncThunk<ApiResponse, RazorpaySuccessResponse, { rejectValue: ApiResponse }>(
  "patientPayment/verify",
  async (values, { rejectWithValue }) => {
    const response = await verifyPaymentFns(values)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const reportPaymentFailedThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientPayment/failed",
  async (orderId, { rejectWithValue }) => {
    const response = await reportPaymentFailedFns(orderId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientPaymentSlice = createSlice({
  name: "patientPayment",
  initialState,
  reducers: {
    // slot clicked -> step 2
    pickPaymentSlot: (state, action: PayloadAction<string>) => {
      state.selectedTime = action.payload
      state.bookingStep = 2
      state.error = ""
    },
    setPaymentReason: (state, action: PayloadAction<string>) => {
      state.reason = action.payload
    },
    goToConfirmStep: (state) => {
      state.bookingStep = 3
      state.error = ""
      state.status = "idle"
    },
    backToSlotStep: (state) => {
      state.bookingStep = 2
      state.error = ""
      state.status = "idle"
    },
    // Razorpay window said payment failed (window stays open for retry)
    setPaymentError: (state, action: PayloadAction<string>) => {
      state.status = "failed"
      state.error = action.payload
    },
    resetPayment: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // chamber or date changed on the details page -> old slot not valid
      .addCase(setPatientDoctorChamber, (state) => {
        state.selectedTime = ""
        state.bookingStep = 1
        state.error = ""
      })
      .addCase(setPatientDoctorDate, (state) => {
        state.selectedTime = ""
        state.bookingStep = 1
        state.error = ""
      })
      // leaving the details page
      .addCase(clearPatientSelectedDoctor, () => initialState)

      // create order
      .addCase(createPaymentOrderThunk.pending, (state) => {
        state.loading = true
        state.status = "creating"
        state.error = ""
      })
      .addCase(createPaymentOrderThunk.fulfilled, (state, action) => {
        state.loading = false
        state.order = getPaymentOrderFromResponse(action.payload)
        state.status = state.order.free ? "success" : "paying"
      })
      .addCase(createPaymentOrderThunk.rejected, (state, action) => {
        state.loading = false
        state.status = "failed"
        state.error = action.payload?.message ?? "Payment could not start. Please try again."
      })

      // verify
      .addCase(verifyPaymentThunk.pending, (state) => {
        state.loading = true
        state.status = "verifying"
        state.error = ""
      })
      .addCase(verifyPaymentThunk.fulfilled, (state) => {
        state.loading = false
        state.status = "success"
        state.order = null
      })
      // 400 = signature wrong, 409 = slot taken while paying (backend refunds)
      .addCase(verifyPaymentThunk.rejected, (state, action) => {
        state.loading = false
        state.status = "failed"
        state.order = null
        state.error = action.payload?.message ?? "Payment verification failed."
      })

      // window closed -> slot freed on the backend, stay on step 3 with Retry
      .addCase(reportPaymentFailedThunk.fulfilled, (state) => {
        state.status = "failed"
        state.order = null
        if (!state.error) state.error = "Payment was cancelled. Tap Retry to pay again."
      })
      .addCase(reportPaymentFailedThunk.rejected, (state) => {
        state.status = "failed"
        state.order = null
        if (!state.error) state.error = "Payment was cancelled. Tap Retry to pay again."
      })
  },
})

export const {
  pickPaymentSlot,
  setPaymentReason,
  goToConfirmStep,
  backToSlotStep,
  setPaymentError,
  resetPayment,
} = patientPaymentSlice.actions

export default patientPaymentSlice.reducer
