import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getDoctorDashboardFns } from "../../services/api/api-function/doctor.function"
import { emptyDoctorDashboardStats } from "../../constants/doctorConstants/doctorDashboard.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorDashboardState } from "../../types/interface/doctorInterface/DoctorDashboard.interface"
import type { DoctorDashboardData } from "../../types/type/doctorType/DoctorDashboard.type"

// CHANGED: new file, doctor Dashboard (same pattern as patientDashboard.slice)
const initialState: DoctorDashboardState = {
  stats: emptyDoctorDashboardStats,
  todayAppointments: [],
  nextAppointment: null,
  patientsByChamber: [],
  weekly: [],
  isLoading: false,
  error: null,
}

// ================= THUNKS =================
export const getDoctorDashboardThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctorDashboard/get",
  async (chamberId, { rejectWithValue }) => {
    const response = await getDoctorDashboardFns(chamberId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const doctorDashboardSlice = createSlice({
  name: "doctorDashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getDoctorDashboardThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getDoctorDashboardThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = action.payload.data as DoctorDashboardData
        state.stats = data.stats
        state.todayAppointments = data.todayAppointments
        state.nextAppointment = data.nextAppointment
        state.patientsByChamber = data.patientsByChamber
        state.weekly = data.weekly
      })
      .addCase(getDoctorDashboardThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load dashboard."
      })
  },
})

export default doctorDashboardSlice.reducer
