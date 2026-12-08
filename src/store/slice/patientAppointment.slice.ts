import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  cancelAppointmentFns,
  getMyAppointmentsFns,
  rescheduleAppointmentFns,
} from "../../services/api/api-function/patient.function"
import {
  getAppointmentFromResponse,
  getAppointmentsFromResponse,
} from "../../services/helper/patientHelper/patientCare.helper"
import { getPatientTodayIso } from "../../services/helper/patientHelper/patientDoctor.helper"
import { emptyRescheduleValues } from "../../constants/patientConstants/patientCare.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientAppointmentState } from "../../types/interface/patientInterface/PatientAppointment.interface"
import type {
  PatientAppointment,
  PatientAppointmentTab,
  PatientCancelPayload,
  PatientRescheduleField,
  PatientReschedulePayload,
} from "../../types/type/patientType/PatientCare.type"

// CHANGED: new file, patient My Appointments (same pattern as patientDoctor.slice)

const initialState: PatientAppointmentState = {
  appointments: [],
  isLoading: false,
  isActionLoading: false,
  error: null,
  message: "",
  tab: "upcoming",

  rescheduleId: "",
  rescheduleForm: emptyRescheduleValues,
  rescheduleError: "",

  cancelId: "",
  cancelReason: "",
}

// ================= THUNKS =================

export const getMyAppointmentsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientAppointment/getMyAppointments",
  async (_, { rejectWithValue }) => {
    const response = await getMyAppointmentsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const cancelAppointmentThunk = createAsyncThunk<ApiResponse, PatientCancelPayload, { rejectValue: ApiResponse }>(
  "patientAppointment/cancel",
  async ({ id, cancelReason }, { rejectWithValue }) => {
    const response = await cancelAppointmentFns(id, cancelReason)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const rescheduleAppointmentThunk = createAsyncThunk<ApiResponse, PatientReschedulePayload, { rejectValue: ApiResponse }>(
  "patientAppointment/reschedule",
  async ({ id, values }, { rejectWithValue }) => {
    const response = await rescheduleAppointmentFns(id, values)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientAppointmentSlice = createSlice({
  name: "patientAppointment",
  initialState,
  reducers: {
    setAppointmentTab: (state, action: PayloadAction<PatientAppointmentTab>) => {
      state.tab = action.payload
    },

    // Reschedule clicked -> same chamber, same date (or today if it passed), slot picked again
    openReschedule: (state, action: PayloadAction<PatientAppointment>) => {
      const appointment = action.payload
      const today = getPatientTodayIso()
      state.rescheduleId = appointment.id
      state.rescheduleForm = {
        chamberId: appointment.chamber ? appointment.chamber.id : "",
        date: appointment.date >= today ? appointment.date : today,
        time: "",
      }
      state.rescheduleError = ""
      state.cancelId = ""
      state.message = ""
    },
    closeReschedule: (state) => {
      state.rescheduleId = ""
      state.rescheduleForm = emptyRescheduleValues
      state.rescheduleError = ""
    },
    // chamber or date changed -> old slot is not valid any more
    setRescheduleField: (state, action: PayloadAction<PatientRescheduleField>) => {
      state.rescheduleForm = { ...state.rescheduleForm, [action.payload.name]: action.payload.value }
      if (action.payload.name !== "time") state.rescheduleForm.time = ""
      state.rescheduleError = ""
    },
    setRescheduleError: (state, action: PayloadAction<string>) => {
      state.rescheduleError = action.payload
    },

    openCancel: (state, action: PayloadAction<string>) => {
      state.cancelId = action.payload
      state.cancelReason = ""
      state.rescheduleId = ""
      state.message = ""
    },
    closeCancel: (state) => {
      state.cancelId = ""
      state.cancelReason = ""
    },
    setCancelReason: (state, action: PayloadAction<string>) => {
      state.cancelReason = action.payload
    },

    clearAppointmentMessage: (state) => {
      state.message = ""
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getMyAppointmentsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getMyAppointmentsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.appointments = getAppointmentsFromResponse(action.payload)
      })
      .addCase(getMyAppointmentsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load appointments."
      })

      // cancel (backend sends no data -> mark it here)
      .addCase(cancelAppointmentThunk.pending, (state) => {
        state.isActionLoading = true
        state.error = null
      })
      .addCase(cancelAppointmentThunk.fulfilled, (state, action) => {
        state.isActionLoading = false
        const { id, cancelReason } = action.meta.arg
        state.appointments = state.appointments.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "cancelled",
                cancelReason,
                cancelledBy: "patient",
                paymentStatus: item.paymentStatus === "paid" ? "refunded" : item.paymentStatus, // CHANGED
              }
            : item,
        )
        state.cancelId = ""
        state.cancelReason = ""
        state.message = action.payload.message
      })
      .addCase(cancelAppointmentThunk.rejected, (state, action) => {
        state.isActionLoading = false
        state.cancelId = ""
        state.error = action.payload?.message ?? "Could not cancel the appointment."
      })

      // reschedule (backend sends the updated appointment)
      .addCase(rescheduleAppointmentThunk.pending, (state) => {
        state.isActionLoading = true
        state.rescheduleError = ""
      })
      .addCase(rescheduleAppointmentThunk.fulfilled, (state, action) => {
        state.isActionLoading = false
        const updated = getAppointmentFromResponse(action.payload)
        state.appointments = state.appointments.map((item) => (item.id === updated.id ? updated : item))
        state.rescheduleId = ""
        state.rescheduleForm = emptyRescheduleValues
        state.tab = "upcoming"
        state.message = action.payload.message
      })
      // form stays open, error shows inside it (e.g. slot taken = 409)
      .addCase(rescheduleAppointmentThunk.rejected, (state, action) => {
        state.isActionLoading = false
        state.rescheduleError = action.payload?.message ?? "Could not reschedule."
      })
  },
})

export const {
  setAppointmentTab,
  openReschedule,
  closeReschedule,
  setRescheduleField,
  setRescheduleError,
  openCancel,
  closeCancel,
  setCancelReason,
  clearAppointmentMessage,
} = patientAppointmentSlice.actions

export default patientAppointmentSlice.reducer
