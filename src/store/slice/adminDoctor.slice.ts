import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  adminDoctorActiveFns,
  adminDoctorDeleteFns,
  adminDoctorListFns,
} from "../../services/api/api-function/adminDoctorapi.function"
import { getDoctorsFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminDoctorState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminDoctorListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminHospital.slice (category slice pattern)
const initialState: AdminDoctorState = {
  isLoading: false,
  isError: null,
  adminDoctors: [],
  stats: { total: 0, active: 0, inactive: 0 },
  specialisations: [],
  filters: {
    search: "",
    specialisation: ADMIN_ALL,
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
// to view doctors
export const getAdminDoctorsThunk = createAsyncThunk<ApiResponse, AdminDoctorListParams, { rejectValue: ApiResponse }>(
  "adminDoctor/list",
  async (params, { rejectWithValue }) => {
    const response = await adminDoctorListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// active <-> inactive
export const toggleDoctorActiveThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminDoctor/active",
  async (userId, { rejectWithValue }) => {
    const response = await adminDoctorActiveFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// permanent delete
export const deleteDoctorThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminDoctor/delete",
  async (userId, { rejectWithValue }) => {
    const response = await adminDoctorDeleteFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminDoctorSlice = createSlice({
  name: "adminDoctor",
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
    setSpecialisation: (state, action) => {
      state.filters.specialisation = action.payload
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
      .addCase(getAdminDoctorsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminDoctorsThunk.fulfilled, (state, action) => {
        const { doctors, stats, specialisations, pagination } = getDoctorsFromResponse(action.payload)
        state.isLoading = false
        state.isError = null
        state.adminDoctors = doctors
        state.stats = stats
        state.specialisations = specialisations
        state.pagination = { ...state.pagination, ...pagination }
      })
      .addCase(getAdminDoctorsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the doctors."
      })

      // active / inactive: update that row + the cards
      .addCase(toggleDoctorActiveThunk.fulfilled, (state, action) => {
        const updated = action.payload.data as { userId: string; isActive: boolean }
        state.adminDoctors = state.adminDoctors.map((doctor) =>
          doctor.userId === updated.userId ? { ...doctor, isActive: updated.isActive } : doctor,
        )
        state.stats.active += updated.isActive ? 1 : -1
        state.stats.inactive += updated.isActive ? -1 : 1
      })

      // delete: remove the row right away; the page then refetches
      .addCase(deleteDoctorThunk.fulfilled, (state, action) => {
        state.adminDoctors = state.adminDoctors.filter((doctor) => doctor.userId !== action.meta.arg)
        state.pagination.totalItems = Math.max(0, state.pagination.totalItems - 1)
      })
  },
})

export const { setPrev, setNext, setLimit, setSearch, setSpecialisation, setStatus } = adminDoctorSlice.actions

export default adminDoctorSlice.reducer
