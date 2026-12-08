import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  completeConsultationFns,
  getConsultationDetailFns,
  getPastConsultationsFns,
  getTodayConsultationsFns,
  startConsultationFns,
} from "../../services/api/api-function/doctor.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorConsultationState } from "../../types/interface/doctorInterface/DoctorConsultations.interface"
import type {
  ConsultationDetail,
  ConsultationItem,
  ConsultationPayload,
  PastConsultation,
} from "../../types/type/doctorType/DoctorConsultations.type"

// CHANGED: new file, doctor Consultations
const initialState: DoctorConsultationState = {
  today: [],
  past: [],
  detail: null,
  isLoading: false,
  detailLoading: false,
  isSaving: false,
  error: null,
}

// ================= THUNKS =================
export const getTodayConsultationsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorConsultation/today",
  async (_, { rejectWithValue }) => {
    const response = await getTodayConsultationsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPastConsultationsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorConsultation/past",
  async (_, { rejectWithValue }) => {
    const response = await getPastConsultationsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getConsultationDetailThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctorConsultation/detail",
  async (id, { rejectWithValue }) => {
    const response = await getConsultationDetailFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const startConsultationThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctorConsultation/start",
  async (id, { rejectWithValue }) => {
    const response = await startConsultationFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const completeConsultationThunk = createAsyncThunk<
  ApiResponse,
  { id: string; data: ConsultationPayload },
  { rejectValue: ApiResponse }
>("doctorConsultation/complete", async ({ id, data }, { rejectWithValue }) => {
  const response = await completeConsultationFns(id, data)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= SLICE =================
const doctorConsultationSlice = createSlice({
  name: "doctorConsultation",
  initialState,
  reducers: {
    clearConsultationDetail: (state) => {
      state.detail = null
    },
  },
  extraReducers: (builder) => {
    builder
      // today
      .addCase(getTodayConsultationsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getTodayConsultationsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.today = (action.payload.data as { patients: ConsultationItem[] }).patients
      })
      .addCase(getTodayConsultationsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load today's patients."
      })
      // past
      .addCase(getPastConsultationsThunk.fulfilled, (state, action) => {
        state.past = (action.payload.data as { consultations: PastConsultation[] }).consultations
      })
      // detail
      .addCase(getConsultationDetailThunk.pending, (state) => {
        state.detailLoading = true
      })
      .addCase(getConsultationDetailThunk.fulfilled, (state, action) => {
        state.detailLoading = false
        state.detail = action.payload.data as ConsultationDetail
      })
      .addCase(getConsultationDetailThunk.rejected, (state, action) => {
        state.detailLoading = false
        state.detail = null
        state.error = action.payload?.message ?? "Could not load this patient."
      })
      // start
      .addCase(startConsultationThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(startConsultationThunk.fulfilled, (state) => {
        state.isSaving = false
      })
      .addCase(startConsultationThunk.rejected, (state) => {
        state.isSaving = false
      })
      // complete
      .addCase(completeConsultationThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(completeConsultationThunk.fulfilled, (state) => {
        state.isSaving = false
        state.detail = null
      })
      .addCase(completeConsultationThunk.rejected, (state) => {
        state.isSaving = false
      })
  },
})

export const { clearConsultationDetail } = doctorConsultationSlice.actions

export default doctorConsultationSlice.reducer