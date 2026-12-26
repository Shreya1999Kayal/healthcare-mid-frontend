import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { adminAppointmentListFns } from "../../api/api-function/adminAppointmentapi.function"
import { getAppointmentsFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminAppointmentState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminAppointmentListParams } from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, same as adminUser.slice (category slice pattern)
const initialState: AdminAppointmentState = {
  isLoading: false,
  isError: null,
  adminAppointments: [],
  stats: { pending: 0, confirmed: 0, completed: 0, cancelled: 0, "no-show": 0 }, // CHANGED
  doctorOptions: [],
  hospitalOptions: [],
  filters: {
    search: "",
    doctorId: ADMIN_ALL,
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
// to view appointments
export const getAdminAppointmentsThunk = createAsyncThunk<ApiResponse, AdminAppointmentListParams, { rejectValue: ApiResponse }>(
  "adminAppointment/list",
  async (params, { rejectWithValue }) => {
    const response = await adminAppointmentListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminAppointmentSlice = createSlice({
  name: "adminAppointment",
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
    setDoctor: (state, action) => {
      state.filters.doctorId = action.payload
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
      .addCase(getAdminAppointmentsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminAppointmentsThunk.fulfilled, (state, action) => {
        const { appointments, stats, doctorOptions, hospitalOptions, pagination } = getAppointmentsFromResponse(action.payload)
        state.isLoading = false
        state.isError = null
        state.adminAppointments = appointments
        state.stats = stats
        state.doctorOptions = doctorOptions
        state.hospitalOptions = hospitalOptions
        state.pagination = { ...state.pagination, ...pagination }
      })
      .addCase(getAdminAppointmentsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the appointments."
      })
  },
})

export const { setPrev, setNext, setLimit, setSearch, setDoctor, setHospital, setStatus } = adminAppointmentSlice.actions

export default adminAppointmentSlice.reducer
