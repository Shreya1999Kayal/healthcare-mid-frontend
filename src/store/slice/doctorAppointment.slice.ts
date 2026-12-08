import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  getDoctorAppointmentsFns,
  updateDoctorAppointmentStatusFns,
} from "../../services/api/api-function/doctor.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorAppointmentState } from "../../types/interface/doctorInterface/DoctorAppointments.interface"
import type {
  DoctorApiAppointment,
  DoctorAppointmentStatusPayload,
} from "../../types/type/doctorType/DoctorAppointments.type"

const initialState: DoctorAppointmentState = {
  appointments: [],
  isLoading: false,
  updatingId: null,
  error: null,
}

// ================= THUNKS =================
export const getDoctorAppointmentsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorAppointment/list",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorAppointmentsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateDoctorAppointmentStatusThunk = createAsyncThunk<
  ApiResponse,
  { id: string; data: DoctorAppointmentStatusPayload },
  { rejectValue: ApiResponse }
>("doctorAppointment/status", async ({ id, data }, { rejectWithValue }) => {
  const response = await updateDoctorAppointmentStatusFns(id, data)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= SLICE =================
const doctorAppointmentSlice = createSlice({
  name: "doctorAppointment",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getDoctorAppointmentsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getDoctorAppointmentsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.appointments = (action.payload.data as { appointments: DoctorApiAppointment[] }).appointments
      })
      .addCase(getDoctorAppointmentsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load the appointments."
      })
      // status
      .addCase(updateDoctorAppointmentStatusThunk.pending, (state, action) => {
        state.updatingId = action.meta.arg.id
        state.error = null
      })
      .addCase(updateDoctorAppointmentStatusThunk.fulfilled, (state, action) => {
        state.updatingId = null
        const updated = (action.payload.data as { appointment: DoctorApiAppointment }).appointment
        state.appointments = state.appointments.map((item) => (item.id === updated.id ? updated : item))
      })
      .addCase(updateDoctorAppointmentStatusThunk.rejected, (state, action) => {
        state.updatingId = null
        state.error = action.payload?.message ?? "Could not update the appointment."
      })
  },
})

export default doctorAppointmentSlice.reducer