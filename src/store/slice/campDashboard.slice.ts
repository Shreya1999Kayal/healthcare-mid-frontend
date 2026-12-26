import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getCampDashboardFns } from "../../api/api-function/campDashboardapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampDashboardState } from "../../types/interface/blood/campInterface/CampDashboard.interface"
import type { CampDashboardData } from "../../types/type/blood/campType/CampDashboard.type"

// CHANGED: new file, category slice pattern (same as campReport.slice)
const initialState: CampDashboardState = {
  stats: {
    upcomingCamps: 0,
    todayCamps: 0,
    totalDonors: 0,
    donated: 0,
    deferred: 0,
    totalUnits: 0,
    pendingHandovers: 0,
    avgRating: 0,
    totalReviews: 0,
  },
  todayCamps: [],
  upcomingCamps: [],
  donorStatus: { registered: 0, donated: 0, deferred: 0 },
  unitsByGroup: { "A+": 0, "A-": 0, "B+": 0, "B-": 0, "AB+": 0, "AB-": 0, "O+": 0, "O-": 0 },
  monthLabels: [],
  monthlyUnits: [],
  monthlyCamps: [],
  recentHandovers: [],
  isLoading: false,
  isError: null,
}

// ================= THUNK =================
export const getCampDashboardThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "campDashboard/get",
  async (_, { rejectWithValue }) => {
    const response = await getCampDashboardFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const campDashboardSlice = createSlice({
  name: "campDashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCampDashboardThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getCampDashboardThunk.fulfilled, (state, action) => {
        const data = action.payload.data as CampDashboardData
        state.isLoading = false
        state.stats = data.stats
        state.todayCamps = data.todayCamps
        state.upcomingCamps = data.upcomingCamps
        state.donorStatus = data.donorStatus
        state.unitsByGroup = data.unitsByGroup
        state.monthLabels = data.monthLabels
        state.monthlyUnits = data.monthlyUnits
        state.monthlyCamps = data.monthlyCamps
        state.recentHandovers = data.recentHandovers
      })
      .addCase(getCampDashboardThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the dashboard."
      })
  },
})

export default campDashboardSlice.reducer
