import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  doneFollowUpFns,
  getDoctorFollowUpsFns,
  remindFollowUpFns,
  rescheduleFollowUpFns,
} from "../../services/api/api-function/doctor.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorFollowUpState } from "../../types/interface/doctorInterface/DoctorFollowUps.interface"
import type { DoctorFollowUp, FollowUpFilter } from "../../types/type/doctorType/DoctorFollowUps.type"

// CHANGED: new file, doctor Follow-ups (same pattern as doctorConsultation.slice)
const initialState: DoctorFollowUpState = {
  followUps: [],
  today: "",
  filter: "today",
  editingId: "",
  newDate: "",
  isLoading: false,
  isSaving: false,
  error: null,
}

// ================= THUNKS =================
export const getDoctorFollowUpsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorFollowUp/list",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorFollowUpsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const remindFollowUpThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctorFollowUp/remind",
  async (id, { rejectWithValue }) => {
    const response = await remindFollowUpFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const rescheduleFollowUpThunk = createAsyncThunk<
  ApiResponse,
  { id: string; dueDate: string },
  { rejectValue: ApiResponse }
>("doctorFollowUp/reschedule", async ({ id, dueDate }, { rejectWithValue }) => {
  const response = await rescheduleFollowUpFns(id, dueDate)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

export const doneFollowUpThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctorFollowUp/done",
  async (id, { rejectWithValue }) => {
    const response = await doneFollowUpFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// swap the one changed card with what the API sent back
const replaceFollowUp = (state: DoctorFollowUpState, payload: ApiResponse) => {
  const updated = (payload.data as { followUp: DoctorFollowUp }).followUp
  state.followUps = state.followUps.map((item) => (item.id === updated.id ? updated : item))
}

// ================= SLICE =================
const doctorFollowUpSlice = createSlice({
  name: "doctorFollowUp",
  initialState,
  reducers: {
    setFollowUpFilter: (state, action: PayloadAction<FollowUpFilter>) => {
      state.filter = action.payload
    },
    startFollowUpEdit: (state, action: PayloadAction<{ id: string; dueDate: string }>) => {
      state.editingId = action.payload.id
      state.newDate = action.payload.dueDate
    },
    setFollowUpNewDate: (state, action: PayloadAction<string>) => {
      state.newDate = action.payload
    },
    cancelFollowUpEdit: (state) => {
      state.editingId = ""
      state.newDate = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getDoctorFollowUpsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getDoctorFollowUpsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = action.payload.data as { followUps: DoctorFollowUp[]; today: string }
        state.followUps = data.followUps
        state.today = data.today
      })
      .addCase(getDoctorFollowUpsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load follow-ups."
      })
      // remind
      .addCase(remindFollowUpThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(remindFollowUpThunk.fulfilled, (state, action) => {
        state.isSaving = false
        replaceFollowUp(state, action.payload)
      })
      .addCase(remindFollowUpThunk.rejected, (state) => {
        state.isSaving = false
      })
      // reschedule
      .addCase(rescheduleFollowUpThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(rescheduleFollowUpThunk.fulfilled, (state, action) => {
        state.isSaving = false
        state.editingId = ""
        state.newDate = ""
        replaceFollowUp(state, action.payload)
      })
      .addCase(rescheduleFollowUpThunk.rejected, (state) => {
        state.isSaving = false
      })
      // done
      .addCase(doneFollowUpThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(doneFollowUpThunk.fulfilled, (state, action) => {
        state.isSaving = false
        replaceFollowUp(state, action.payload)
      })
      .addCase(doneFollowUpThunk.rejected, (state) => {
        state.isSaving = false
      })
  },
})

export const { setFollowUpFilter, startFollowUpEdit, setFollowUpNewDate, cancelFollowUpEdit } =
  doctorFollowUpSlice.actions

export default doctorFollowUpSlice.reducer
