import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getBloodBankReportsFns } from "../../services/api/api-function/bloodBank.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodReportState } from "../../types/interface/blood/bloodBankInterface/BloodBankReport.interface"
import type {
  BloodReportStats,
  HospitalSupply,
  PartnerHospital,
} from "../../types/type/blood/bloodBankType/BloodBankReport.type"

// CHANGED: new file, category slice pattern - real reports replace the mock constants
const initialState: BloodReportState = {
  stats: { unitsSupplied: 0, requestsServed: 0, partnerHospitals: 0 },
  topHospitals: [],
  partners: [],
  isLoading: false,
  isError: null,
}

// ================= THUNK =================
export const getBloodBankReportsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodReport/get",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankReportsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const bloodReportSlice = createSlice({
  name: "bloodReport",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getBloodBankReportsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankReportsThunk.fulfilled, (state, action) => {
        const data = action.payload.data as {
          stats: BloodReportStats
          topHospitals: HospitalSupply[]
          partners: PartnerHospital[]
        }
        state.isLoading = false
        state.stats = data.stats
        state.topHospitals = data.topHospitals
        state.partners = data.partners
      })
      .addCase(getBloodBankReportsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the reports."
      })
  },
})

export default bloodReportSlice.reducer
