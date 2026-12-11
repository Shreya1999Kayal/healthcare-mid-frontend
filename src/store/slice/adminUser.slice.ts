import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { adminUserBlockFns, adminUserListFns } from "../../services/api/api-function/adminUserapi.function"
import { getUsersFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminUserState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminUserListParams, AdminUserStatus } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminDoctor.slice (category slice pattern)
const initialState: AdminUserState = {
  isLoading: false,
  isError: null,
  adminUsers: [],
  stats: { total: 0, active: 0, blocked: 0 },
  filters: {
    search: "",
    role: ADMIN_ALL,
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
// to view users
export const getAdminUsersThunk = createAsyncThunk<ApiResponse, AdminUserListParams, { rejectValue: ApiResponse }>(
  "adminUser/list",
  async (params, { rejectWithValue }) => {
    const response = await adminUserListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// block <-> unblock
export const toggleUserBlockThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminUser/block",
  async (userId, { rejectWithValue }) => {
    const response = await adminUserBlockFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminUserSlice = createSlice({
  name: "adminUser",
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
    setRole: (state, action) => {
      state.filters.role = action.payload
      state.pagination.page = 1
    },
    setStatus: (state, action) => {
      state.filters.status = action.payload
      state.pagination.page = 1
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getAdminUsersThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminUsersThunk.fulfilled, (state, action) => {
        const { users, stats, pagination } = getUsersFromResponse(action.payload)
        state.isLoading = false
        state.isError = null
        state.adminUsers = users
        state.stats = stats
        state.pagination = { ...state.pagination, ...pagination }
      })
      .addCase(getAdminUsersThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the users."
      })

      // block / unblock: update that row + the cards
      .addCase(toggleUserBlockThunk.fulfilled, (state, action) => {
        const updated = action.payload.data as { userId: string; status: AdminUserStatus }
        state.adminUsers = state.adminUsers.map((user) =>
          user.id === updated.userId ? { ...user, status: updated.status } : user,
        )
        state.stats.blocked += updated.status === "blocked" ? 1 : -1
        state.stats.active += updated.status === "blocked" ? -1 : 1
      })
  },
})

export const { setPrev, setNext, setLimit, setSearch, setRole, setStatus } = adminUserSlice.actions

export default adminUserSlice.reducer
