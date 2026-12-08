import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getDoctorQueueFns, updateDoctorQueueFns } from "../../services/api/api-function/doctor.function"
import { AVG_CONSULT_MINUTES } from "../../constants/doctorConstants/doctorQueue.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorQueueState } from "../../types/interface/doctorInterface/DoctorQueue.interface"
import type { DoctorQueueResponse, QueueAction } from "../../types/type/doctorType/DoctorQueue.type"

// CHANGED: new file, doctor Queue
const initialState: DoctorQueueState = {
  queue: [],
  avgMinutes: AVG_CONSULT_MINUTES,
  isLoading: false,
  updatingId: null,
  error: null,
}

// ================= THUNKS =================
// silent = true for the auto refresh (no "Loading..." flash)
export const getDoctorQueueThunk = createAsyncThunk<ApiResponse, boolean | undefined, { rejectValue: ApiResponse }>(
  "doctorQueue/list",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorQueueFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateDoctorQueueThunk = createAsyncThunk<
  ApiResponse,
  { action: QueueAction; id: string },
  { rejectValue: ApiResponse }
>("doctorQueue/update", async ({ action, id }, { rejectWithValue }) => {
  const response = await updateDoctorQueueFns(action, id)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= SLICE =================
const doctorQueueSlice = createSlice({
  name: "doctorQueue",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getDoctorQueueThunk.pending, (state, action) => {
        if (!action.meta.arg) state.isLoading = true
      })
      .addCase(getDoctorQueueThunk.fulfilled, (state, action) => {
        const data = action.payload.data as DoctorQueueResponse
        state.isLoading = false
        state.error = null
        state.queue = data.queue
        state.avgMinutes = data.avgMinutes
      })
      .addCase(getDoctorQueueThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load the queue."
      })
      // check in / skip / done / call next (API sends the new queue back)
      .addCase(updateDoctorQueueThunk.pending, (state, action) => {
        state.updatingId = action.meta.arg.id
        state.error = null
      })
      .addCase(updateDoctorQueueThunk.fulfilled, (state, action) => {
        const data = action.payload.data as DoctorQueueResponse
        state.updatingId = null
        state.queue = data.queue
        state.avgMinutes = data.avgMinutes
      })
      .addCase(updateDoctorQueueThunk.rejected, (state, action) => {
        state.updatingId = null
        state.error = action.payload?.message ?? "Could not update the queue."
      })
  },
})

export default doctorQueueSlice.reducer