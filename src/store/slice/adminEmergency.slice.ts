import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { adminEmergencyListFns } from "../../services/api/api-function/adminEmergencyapi.function"
import { getEmergencyCasesFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminEmergencyState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminEmergencyListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminAppointment.slice (category slice pattern)
const initialState: AdminEmergencyState = {
  isLoading: false,
  isError: null,
  cases: [],
  stats: { incoming: 0, arrived: 0, inTreatment: 0, admitted: 0 },
  hospitalOptions: [],
  filters: {
    search: "",
    hospitalId: ADMIN_ALL,
    status: ADMIN_ALL,
  },
  pagination: {
    totalItems: 0,
    totalPages: 0,
    page: 1,
    limit: 5,
  },
}

// ================= THUNKS =================
// to view emergency cases
export const getAdminEmergencyThunk = createAsyncThunk<ApiResponse, AdminEmergencyListParams, { rejectValue: ApiResponse }>(
  "adminEmergency/list",
  async (params, { rejectWithValue }) => {
    const response = await adminEmergencyListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminEmergencySlice = createSlice({
  name: "adminEmergency",
  initialState,
  reducers: {
    setPrev: (state) => {
      if (state.pagination.page > 1) state.pagination.page -= 1
    },
    setNext: (state) => {
      if (state.pagination.page < state.pagination.totalPages) state.pagination.page += 1
    },
    setLimit: (state, action) => {
      state.pagination.limit = action.payload
      state.pagination.page = 1
    },
    // filters: back to page 1 so results are not hidden on a later page
    setSearch: (state, action) => {
      state.filters.search = action.payload
      state.pagination.page = 1
    },
    setHospital: (state, action) => {
      state.filters.hospitalId = action.payload
      state.pagination.page = 1
    },
    setStatus: (state, action) => {
      state.filters.status = action.payload
      state.pagination.page = 1
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAdminEmergencyThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminEmergencyThunk.fulfilled, (state, action) => {
        const { cases, stats, hospitalOptions, pagination } = getEmergencyCasesFromResponse(action.payload)
        state.isLoading = false
        state.isError = null
        state.cases = cases
        state.stats = stats
        state.hospitalOptions = hospitalOptions
        state.pagination = { ...state.pagination, ...pagination }
      })
      .addCase(getAdminEmergencyThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the emergency cases."
      })
  },
})

export const { setPrev, setNext, setLimit, setSearch, setHospital, setStatus } = adminEmergencySlice.actions

export default adminEmergencySlice.reducer
