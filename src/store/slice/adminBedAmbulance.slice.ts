import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { adminBedAmbulanceFns } from "../../services/api/api-function/adminBedAmbulanceapi.function"
import { getBedsAmbulancesFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminBedAmbulanceState } from "../../types/interface/adminInterface/AdminManagement.interface"

// CHANGED: new file, same as adminEmergency.slice (category slice pattern), no pagination
const initialState: AdminBedAmbulanceState = {
  isLoading: false,
  isError: null,
  summary: { freeGeneral: 0, freeIcu: 0, ambulancesAvailable: 0, ambulancesTotal: 0 },
  beds: [],
  ambulances: [],
  hospitalOptions: [],
  filters: {
    search: "",
    hospitalId: ADMIN_ALL,
    status: ADMIN_ALL,
  },
}

// ================= THUNKS =================
// to view beds + ambulances of every hospital
export const getAdminBedAmbulanceThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "adminBedAmbulance/overview",
  async (_, { rejectWithValue }) => {
    const response = await adminBedAmbulanceFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminBedAmbulanceSlice = createSlice({
  name: "adminBedAmbulance",
  initialState,
  reducers: {
    // filters kept in Redux (no useState in the page)
    setSearch: (state, action) => {
      state.filters.search = action.payload
    },
    setHospital: (state, action) => {
      state.filters.hospitalId = action.payload
    },
    setStatus: (state, action) => {
      state.filters.status = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAdminBedAmbulanceThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminBedAmbulanceThunk.fulfilled, (state, action) => {
        const { summary, beds, ambulances, hospitalOptions } = getBedsAmbulancesFromResponse(action.payload)
        state.isLoading = false
        state.isError = null
        state.summary = summary
        state.beds = beds
        state.ambulances = ambulances
        state.hospitalOptions = hospitalOptions
      })
      .addCase(getAdminBedAmbulanceThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load beds and ambulances."
      })
  },
})

export const { setSearch, setHospital, setStatus } = adminBedAmbulanceSlice.actions

export default adminBedAmbulanceSlice.reducer
