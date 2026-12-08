import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getHospitalAppointmentsFns } from "../../services/api/api-function/hospitalAppointmentapi.function"
import { ALL_OPTION } from "../../constants/hospitalConstants/hospitalDoctor.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalAppointmentState } from "../../types/interface/hospitalInterface/HospitalAppointment.interface"
import type { AppointmentDayTab, HospitalApiAppointment } from "../../types/type/hospitalType/HospitalAppointment.type"

// CHANGED: new file, category slice pattern (same as hospitalDoctor.slice)
const initialState: HospitalAppointmentState = {
  isLoading: false,
  isError: null,
  appointments: [], // empty at first, filled only from the API
  tab: "today",
  search: "",
  doctorFilter: ALL_OPTION,
  statusFilter: ALL_OPTION,
}

// ================= THUNKS =================
export const getHospitalAppointmentsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalAppointment/list",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalAppointmentsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const hospitalAppointmentSlice = createSlice({
  name: "hospitalAppointment",
  initialState,
  reducers: {
    setAppointmentTab: (state, action: PayloadAction<AppointmentDayTab>) => {
      state.tab = action.payload
    },
    setAppointmentSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload
    },
    setAppointmentDoctor: (state, action: PayloadAction<string>) => {
      state.doctorFilter = action.payload
    },
    setAppointmentStatus: (state, action: PayloadAction<string>) => {
      state.statusFilter = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getHospitalAppointmentsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalAppointmentsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.appointments = (action.payload.data as { appointments: HospitalApiAppointment[] }).appointments
      })
      .addCase(getHospitalAppointmentsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the appointments."
      })
  },
})

export const { setAppointmentTab, setAppointmentSearch, setAppointmentDoctor, setAppointmentStatus } =
  hospitalAppointmentSlice.actions

export default hospitalAppointmentSlice.reducer
