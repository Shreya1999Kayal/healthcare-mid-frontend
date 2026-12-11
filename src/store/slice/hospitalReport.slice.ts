import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getHospitalReportFns } from "../../services/api/api-function/hospitalReportapi.function"
import { emptyHospitalReport } from "../../constants/hospitalConstants/hospitalReport.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalReportState } from "../../types/interface/hospitalInterface/HospitalReport.interface"
import type { HospitalReport, ReportPeriod } from "../../types/type/hospitalType/HospitalReport.type"

// CHANGED: new file, category slice pattern (same as hospitalReview.slice)
const initialState: HospitalReportState = {
  isLoading: false,
  isError: null,
  report: emptyHospitalReport, // filled only from the API
  period: "week",
}

// ================= THUNKS =================
export const getHospitalReportThunk = createAsyncThunk<ApiResponse, ReportPeriod, { rejectValue: ApiResponse }>(
  "hospitalReport/get",
  async (period, { rejectWithValue }) => {
    const response = await getHospitalReportFns(period)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const hospitalReportSlice = createSlice({
  name: "hospitalReport",
  initialState,
  reducers: {
    // replaces useState in ReportsAnalytics
    setReportPeriod: (state, action: PayloadAction<ReportPeriod>) => {
      state.period = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getHospitalReportThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalReportThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = action.payload.data as { report: HospitalReport }
        state.report = data.report
      })
      .addCase(getHospitalReportThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the report."
      })
  },
})

export const { setReportPeriod } = hospitalReportSlice.actions

export default hospitalReportSlice.reducer
