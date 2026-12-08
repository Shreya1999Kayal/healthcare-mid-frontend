import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  adminHospitalActiveFns,
  adminHospitalDeleteFns,
  adminHospitalListFns,
} from "../../services/api/api-function/adminHospitalapi.function"
import { getHospitalsFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminHospitalState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminHospital } from "../../types/type/adminType/AdminManagement.type"

const initialState: AdminHospitalState = {
  isLoading: false,
  isError: null,
  adminHospitals: [],
  dialog: {
    hospitalDialog: false, // View modal
    isView: null,
  },
  pagination: {
    totalItems: 0,
    totalPages: 0,
    page: 1,
    limit: 5,
  },
}

// ================= THUNKS =================
// not using try catch here, errors are already handled in adminHospitalapi.function.ts

// to view hospitals
export const getAdminHospitalsThunk = createAsyncThunk<ApiResponse, { page: number; limit: number }, { rejectValue: ApiResponse }>(
  "adminHospital/list",
  async (params, { rejectWithValue }) => {
    const response = await adminHospitalListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// active <-> inactive
export const toggleHospitalActiveThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospital/active",
  async (userId, { rejectWithValue }) => {
    const response = await adminHospitalActiveFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// permanent delete
export const deleteHospitalThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospital/delete",
  async (userId, { rejectWithValue }) => {
    const response = await adminHospitalDeleteFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminHospitalSlice = createSlice({
  name: "adminHospital",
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
    handleHospitalOpenDialog: (state, action) => {
      state.dialog.isView = action.payload
      state.dialog.hospitalDialog = true
    },
    handleHospitalCloseDialog: (state) => {
      state.dialog.hospitalDialog = false
      state.dialog.isView = null
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getAdminHospitalsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminHospitalsThunk.fulfilled, (state, action) => {
        const { hospitals, pagination } = getHospitalsFromResponse(action.payload)
        state.isLoading = false
        state.isError = null
        state.adminHospitals = hospitals
        state.pagination = { ...state.pagination, ...pagination }
      })
      .addCase(getAdminHospitalsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the hospitals."
      })

      // active / inactive: update only that row
      .addCase(toggleHospitalActiveThunk.fulfilled, (state, action) => {
        const updated = action.payload.data as { userId: string; isActive: boolean }
        state.adminHospitals = state.adminHospitals.map((hospital: AdminHospital) =>
          hospital.userId === updated.userId ? { ...hospital, isActive: updated.isActive } : hospital,
        )
      })

      // delete: remove the row right away; the page then refetches
      .addCase(deleteHospitalThunk.fulfilled, (state, action) => {
        state.adminHospitals = state.adminHospitals.filter((hospital) => hospital.userId !== action.meta.arg)
        state.pagination.totalItems = Math.max(0, state.pagination.totalItems - 1)
      })
  },
})

export const { setPrev, setNext, setLimit, handleHospitalOpenDialog, handleHospitalCloseDialog } = adminHospitalSlice.actions

export default adminHospitalSlice.reducer
