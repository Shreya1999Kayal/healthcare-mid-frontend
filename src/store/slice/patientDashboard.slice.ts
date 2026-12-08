import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getPatientDashboardFns } from "../../services/api/api-function/patient.function"
import { getDashboardFromResponse } from "../../services/helper/patientHelper/patientDashboard.helper"
import { emptyPatientDashboardStats } from "../../constants/patientConstants/patientDashboard.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientDashboardState } from "../../types/interface/patientInterface/PatientDashboard.interface"

// CHANGED: new file, patient Dashboard (same pattern as patientAppointment.slice)

const initialState: PatientDashboardState = {
  stats: emptyPatientDashboardStats,
  nextAppointment: null,
  recentAppointments: [],
  isLoading: false,
  error: null,
}

// ================= THUNKS =================

export const getPatientDashboardThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientDashboard/getDashboard",
  async (_, { rejectWithValue }) => {
    const response = await getPatientDashboardFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientDashboardSlice = createSlice({
  name: "patientDashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getPatientDashboardThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getPatientDashboardThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = getDashboardFromResponse(action.payload)
        state.stats = data.stats
        state.nextAppointment = data.nextAppointment
        state.recentAppointments = data.recentAppointments
      })
      .addCase(getPatientDashboardThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load dashboard."
      })
  },
})

export default patientDashboardSlice.reducer
