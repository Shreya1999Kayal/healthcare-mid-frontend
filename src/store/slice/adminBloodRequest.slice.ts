import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { adminBloodRequestListFns } from "../../api/api-function/adminBloodRequestapi.function"
import { getBloodRequestsFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminBloodRequestState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminBloodRequestListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same pattern as adminDonor.slice
const initialState: AdminBloodRequestState = {
  isLoading: false,
  isError: null,
  requests: [],
  stats: { total: 0, pending: 0, delivered: 0, emergency: 0 },
  filters: { search: "", status: ADMIN_ALL, bloodGroup: ADMIN_ALL, urgency: ADMIN_ALL, source: ADMIN_ALL },
  pagination: { totalItems: 0, totalPages: 0, page: 1, limit: 5 },
}

// ================= THUNK =================
export const getAdminBloodRequestsThunk = createAsyncThunk<ApiResponse, AdminBloodRequestListParams, { rejectValue: ApiResponse }>(
  "adminBloodRequest/list",
  async (params, { rejectWithValue }) => {
    const response = await adminBloodRequestListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminBloodRequestSlice = createSlice({
  name: "adminBloodRequest",
  initialState,
  reducers: {
    // filters: back to page 1 so results are not hidden on a later page
    setSearch: (state, action) => {
      state.filters.search = action.payload
      state.pagination.page = 1
    },
    setStatus: (state, action) => {
      state.filters.status = action.payload
      state.pagination.page = 1
    },
    setBloodGroup: (state, action) => {
      state.filters.bloodGroup = action.payload
      state.pagination.page = 1
    },
    setUrgency: (state, action) => {
      state.filters.urgency = action.payload
      state.pagination.page = 1
    },
    setSource: (state, action) => {
      state.filters.source = action.payload
      state.pagination.page = 1
    },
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
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAdminBloodRequestsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminBloodRequestsThunk.fulfilled, (state, action) => {
        const { requests, stats, pagination } = getBloodRequestsFromResponse(action.payload)
        state.isLoading = false
        state.requests = requests
        state.stats = stats
        state.pagination = pagination
      })
      .addCase(getAdminBloodRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the blood requests."
      })
  },
})

export const { setSearch, setStatus, setBloodGroup, setUrgency, setSource, setPrev, setNext, setLimit } =
  adminBloodRequestSlice.actions

export default adminBloodRequestSlice.reducer
