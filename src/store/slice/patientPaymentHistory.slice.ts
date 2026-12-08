import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { getMyPaymentsFns, getPaymentReceiptFns } from "../../services/api/api-function/patient.function"
import { getPaymentsFromResponse, getReceiptFromResponse } from "../../services/helper/patientHelper/patientCare.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientPaymentHistoryState } from "../../types/interface/patientInterface/PatientPayment.interface"
import type { PatientPaymentTab } from "../../types/type/patientType/PatientPayment.type"

// CHANGED: new file, Payments section (same pattern as patientFollowUp.slice)
// separate from patientPayment.slice, because resetPayment there would wipe this history

const initialState: PatientPaymentHistoryState = {
  payments: [],
  isLoading: false,
  error: null,
  tab: "all",
  receipt: null,
  receiptLoadingId: "",
}

// ================= THUNKS =================

export const getMyPaymentsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientPaymentHistory/getMyPayments",
  async (_, { rejectWithValue }) => {
    const response = await getMyPaymentsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPaymentReceiptThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientPaymentHistory/getReceipt",
  async (id, { rejectWithValue }) => {
    const response = await getPaymentReceiptFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientPaymentHistorySlice = createSlice({
  name: "patientPaymentHistory",
  initialState,
  reducers: {
    setPaymentTab: (state, action: PayloadAction<PatientPaymentTab>) => {
      state.tab = action.payload
    },
    closePaymentReceipt: (state) => {
      state.receipt = null
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getMyPaymentsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getMyPaymentsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.payments = getPaymentsFromResponse(action.payload)
      })
      .addCase(getMyPaymentsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load payments."
      })

      // receipt (action.meta.arg = the id we sent)
      .addCase(getPaymentReceiptThunk.pending, (state, action) => {
        state.receiptLoadingId = action.meta.arg
        state.error = null
      })
      .addCase(getPaymentReceiptThunk.fulfilled, (state, action) => {
        state.receiptLoadingId = ""
        state.receipt = getReceiptFromResponse(action.payload)
      })
      .addCase(getPaymentReceiptThunk.rejected, (state, action) => {
        state.receiptLoadingId = ""
        state.error = action.payload?.message ?? "Could not load receipt."
      })
  },
})

export const { setPaymentTab, closePaymentReceipt } = patientPaymentHistorySlice.actions

export default patientPaymentHistorySlice.reducer
