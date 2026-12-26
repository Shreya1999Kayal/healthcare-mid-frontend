import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getCampReportsFns } from "../../api/api-function/campReportapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampReportState } from "../../types/interface/blood/campInterface/CampReport.interface"
import type {
  CampReportBank,
  CampReportByBloodGroup,
  CampReportRow,
  CampReportStats,
} from "../../types/type/blood/campType/CampReport.type"

// CHANGED: new file, category slice pattern (same as bloodReport.slice)
const initialState: CampReportState = {
  stats: {
    campsHeld: 0,
    upcomingCamps: 0,
    cancelledCamps: 0,
    donorsDonated: 0,
    donorsRegistered: 0,
    donorsDeferred: 0,
    sevaDonors: 0,
    outsiderDonors: 0,
    unitsCollected: 0,
    unitsAccepted: 0,
    pendingHandovers: 0,
  },
  byBloodGroup: { "A+": 0, "A-": 0, "B+": 0, "B-": 0, "AB+": 0, "AB-": 0, "O+": 0, "O-": 0 },
  perCamp: [],
  byBank: [],
  isLoading: false,
  isError: null,
}

// ================= THUNK =================
export const getCampReportsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "campReport/get",
  async (_, { rejectWithValue }) => {
    const response = await getCampReportsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const campReportSlice = createSlice({
  name: "campReport",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCampReportsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getCampReportsThunk.fulfilled, (state, action) => {
        const data = action.payload.data as {
          stats: CampReportStats
          byBloodGroup: CampReportByBloodGroup
          perCamp: CampReportRow[]
          byBank: CampReportBank[]
        }
        state.isLoading = false
        state.stats = data.stats
        state.byBloodGroup = data.byBloodGroup
        state.perCamp = data.perCamp
        state.byBank = data.byBank
      })
      .addCase(getCampReportsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the reports."
      })
  },
})

export default campReportSlice.reducer
