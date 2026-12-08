import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { getMyPrescriptionsFns } from "../../services/api/api-function/patient.function"
import { getPrescriptionsFromResponse } from "../../services/helper/patientHelper/patientCare.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientPrescriptionState } from "../../types/interface/patientInterface/PatientPrescription.interface"

// CHANGED: new file, patient Prescriptions (same pattern as patientFollowUp.slice)

const initialState: PatientPrescriptionState = {
  prescriptions: [],
  isLoading: false,
  error: null,
  viewId: "",
}

// ================= THUNKS =================

export const getMyPrescriptionsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientPrescription/getMyPrescriptions",
  async (_, { rejectWithValue }) => {
    const response = await getMyPrescriptionsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientPrescriptionSlice = createSlice({
  name: "patientPrescription",
  initialState,
  reducers: {
    openPrescription: (state, action: PayloadAction<string>) => {
      state.viewId = action.payload
    },
    closePrescription: (state) => {
      state.viewId = ""
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMyPrescriptionsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getMyPrescriptionsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.prescriptions = getPrescriptionsFromResponse(action.payload)
      })
      .addCase(getMyPrescriptionsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load prescriptions."
      })
  },
})

export const { openPrescription, closePrescription } = patientPrescriptionSlice.actions

export default patientPrescriptionSlice.reducer
