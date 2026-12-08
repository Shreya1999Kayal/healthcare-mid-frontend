import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  adminDoctorChambersFns,
  adminDoctorDetailsFns,
  adminDoctorScheduleFns,
} from "../../services/api/api-function/adminDoctorapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminDoctorDetailsState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type { AdminDoctorDetails } from "../../types/type/adminType/AdminManagement.type"
import type { DoctorChamber } from "../../types/type/doctorType/DoctorChambers.type"
import type { ChamberSchedule, DoctorLeave, SpecialSchedule } from "../../types/type/doctorType/DoctorSchedule.type"

// CHANGED: new file, same idea as adminHospitalDetails.slice (read-only for now)
const initialState: AdminDoctorDetailsState = {
  isLoading: false,
  isError: null,
  details: null,
  chambers: [],
  selectedChamberId: "",
  scheduleLoading: false,
  schedule: null,
  leaves: [],
  specials: [],
}

// ================= THUNKS =================
export const getAdminDoctorDetailsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminDoctorDetails/details",
  async (userId, { rejectWithValue }) => {
    const response = await adminDoctorDetailsFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getAdminDoctorChambersThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminDoctorDetails/chambers",
  async (userId, { rejectWithValue }) => {
    const response = await adminDoctorChambersFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getAdminDoctorScheduleThunk = createAsyncThunk<
  ApiResponse,
  { userId: string; chamberId: string },
  { rejectValue: ApiResponse }
>("adminDoctorDetails/schedule", async (params, { rejectWithValue }) => {
  const response = await adminDoctorScheduleFns(params)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= SLICE =================
const adminDoctorDetailsSlice = createSlice({
  name: "adminDoctorDetails",
  initialState,
  reducers: {
    // Schedule tab chamber dropdown
    selectChamber: (state, action) => {
      state.selectedChamberId = action.payload
    },
    // leaving the page -> empty, so another doctor doesn't show old data
    clearAdminDoctorDetails: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // overview
      .addCase(getAdminDoctorDetailsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminDoctorDetailsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.details = (action.payload.data as { doctor: AdminDoctorDetails }).doctor
      })
      .addCase(getAdminDoctorDetailsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the doctor."
      })

      // chambers
      .addCase(getAdminDoctorChambersThunk.fulfilled, (state, action) => {
        state.chambers = (action.payload.data as { chambers: DoctorChamber[] }).chambers
      })

      // schedule of one chamber
      .addCase(getAdminDoctorScheduleThunk.pending, (state) => {
        state.scheduleLoading = true
      })
      .addCase(getAdminDoctorScheduleThunk.fulfilled, (state, action) => {
        const data = action.payload.data as {
          schedule: ChamberSchedule | null
          leaves: DoctorLeave[]
          specials: SpecialSchedule[]
        }
        state.scheduleLoading = false
        state.schedule = data.schedule
        state.leaves = data.leaves
        state.specials = data.specials
      })
      .addCase(getAdminDoctorScheduleThunk.rejected, (state) => {
        state.scheduleLoading = false
        state.schedule = null
        state.leaves = []
        state.specials = []
      })
  },
})

export const { selectChamber, clearAdminDoctorDetails } = adminDoctorDetailsSlice.actions

export default adminDoctorDetailsSlice.reducer
