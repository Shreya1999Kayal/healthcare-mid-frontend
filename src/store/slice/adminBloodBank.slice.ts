import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  adminBloodBankActiveFns,
  adminBloodBankListFns,
  adminCampListFns,
} from "../../api/api-function/adminBloodBankapi.function"
import { getBloodBanksFromResponse, getCampsFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminBloodBankState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminBloodBankListParams, AdminCampListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same pattern as adminDoctor.slice
const initialState: AdminBloodBankState = {
  isLoading: false,
  isError: null,
  banks: [],
  camps: [],
  stats: { total: 0, upcomingCamps: 0, lowStockBanks: [] },
  tab: "banks",
  filters: { search: "", campStatus: ADMIN_ALL },
  pagination: { totalItems: 0, totalPages: 0, page: 1, limit: 5 },
}

// ================= THUNKS =================
// Blood banks tab (+ cards and low stock alerts)
export const getAdminBloodBanksThunk = createAsyncThunk<ApiResponse, AdminBloodBankListParams, { rejectValue: ApiResponse }>(
  "adminBloodBank/banks",
  async (params, { rejectWithValue }) => {
    const response = await adminBloodBankListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// Camps tab
export const getAdminCampsThunk = createAsyncThunk<ApiResponse, AdminCampListParams, { rejectValue: ApiResponse }>(
  "adminBloodBank/camps",
  async (params, { rejectWithValue }) => {
    const response = await adminCampListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// active <-> suspended
export const toggleBloodBankActiveThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminBloodBank/active",
  async (userId, { rejectWithValue }) => {
    const response = await adminBloodBankActiveFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminBloodBankSlice = createSlice({
  name: "adminBloodBank",
  initialState,
  reducers: {
    // other tab: empty search, page 1
    setTab: (state, action) => {
      state.tab = action.payload
      state.filters.search = ""
      state.filters.campStatus = ADMIN_ALL
      state.pagination.page = 1
    },
    setSearch: (state, action) => {
      state.filters.search = action.payload
      state.pagination.page = 1
    },
    setCampStatus: (state, action) => {
      state.filters.campStatus = action.payload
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
      // blood banks
      .addCase(getAdminBloodBanksThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminBloodBanksThunk.fulfilled, (state, action) => {
        const { banks, stats, pagination } = getBloodBanksFromResponse(action.payload)
        state.stats = stats
        state.banks = banks
        if (state.tab !== "banks") return // late reply, admin already opened Camps
        state.isLoading = false
        state.pagination = pagination
      })
      .addCase(getAdminBloodBanksThunk.rejected, (state, action) => {
        if (state.tab !== "banks") return
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the blood banks."
      })

      // camps
      .addCase(getAdminCampsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminCampsThunk.fulfilled, (state, action) => {
        const { camps, pagination } = getCampsFromResponse(action.payload)
        state.camps = camps
        if (state.tab !== "camps") return // late reply, admin already opened Blood banks
        state.isLoading = false
        state.pagination = pagination
      })
      .addCase(getAdminCampsThunk.rejected, (state, action) => {
        if (state.tab !== "camps") return
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the camps."
      })
  },
})

export const { setTab, setSearch, setCampStatus, setPrev, setNext, setLimit } = adminBloodBankSlice.actions

export default adminBloodBankSlice.reducer
