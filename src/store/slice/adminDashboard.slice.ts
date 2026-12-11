import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getAdminDashboardFns } from "../../services/api/api-function/adminDashboardapi.function"
import {
  emptyAdminDashboardCharts,
  emptyAdminDashboardStats,
} from "../../constants/adminConstants/adminDashboard.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminDashboardState } from "../../types/interface/adminInterface/AdminDashboard.interface"
import type { AdminDashboardData } from "../../types/type/adminType/AdminDashboard.type"

// CHANGED: new file, admin Dashboard (same pattern as doctorDashboard.slice)
const initialState: AdminDashboardState = {
  stats: emptyAdminDashboardStats,
  charts: emptyAdminDashboardCharts,
  isLoading: false,
  error: null,
}

// ================= THUNKS =================
export const getAdminDashboardThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "adminDashboard/get",
  async (_, { rejectWithValue }) => {
    const response = await getAdminDashboardFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminDashboardSlice = createSlice({
  name: "adminDashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAdminDashboardThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getAdminDashboardThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = action.payload.data as AdminDashboardData
        state.stats = data.stats
        state.charts = data.charts
      })
      .addCase(getAdminDashboardThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load dashboard."
      })
  },
})

export default adminDashboardSlice.reducer
