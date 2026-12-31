import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { adminDonorActiveFns, adminDonorListFns } from "../../api/api-function/adminDonorapi.function"
import { getDonorsFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminDonorState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminDonorListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same pattern as adminBloodBank.slice
const initialState: AdminDonorState = {
  isLoading: false,
  isError: null,
  donors: [],
  stats: { total: 0, eligible: 0, suspended: 0 },
  filters: { search: "", bloodGroup: ADMIN_ALL, eligibility: ADMIN_ALL, status: ADMIN_ALL },
  pagination: { totalItems: 0, totalPages: 0, page: 1, limit: 5 },
}

// ================= THUNKS =================
// list + cards
export const getAdminDonorsThunk = createAsyncThunk<ApiResponse, AdminDonorListParams, { rejectValue: ApiResponse }>(
  "adminDonor/list",
  async (params, { rejectWithValue }) => {
    const response = await adminDonorListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// active <-> suspended
export const toggleDonorActiveThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminDonor/active",
  async (userId, { rejectWithValue }) => {
    const response = await adminDonorActiveFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminDonorSlice = createSlice({
  name: "adminDonor",
  initialState,
  reducers: {
    // filters: back to page 1 so results are not hidden on a later page
    setSearch: (state, action) => {
      state.filters.search = action.payload
      state.pagination.page = 1
    },
    setBloodGroup: (state, action) => {
      state.filters.bloodGroup = action.payload
      state.pagination.page = 1
    },
    setEligibility: (state, action) => {
      state.filters.eligibility = action.payload
      state.pagination.page = 1
    },
    setStatus: (state, action) => {
      state.filters.status = action.payload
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
      .addCase(getAdminDonorsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminDonorsThunk.fulfilled, (state, action) => {
        const { donors, stats, pagination } = getDonorsFromResponse(action.payload)
        state.isLoading = false
        state.donors = donors
        state.stats = stats
        state.pagination = pagination
      })
      .addCase(getAdminDonorsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the donors."
      })
  },
})

export const { setSearch, setBloodGroup, setEligibility, setStatus, setPrev, setNext, setLimit } = adminDonorSlice.actions

export default adminDonorSlice.reducer
