import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  cancelHospitalBloodRequestFns,
  createHospitalBloodRequestFns,
  getBloodBanksForHospitalFns,
  getHospitalBloodRequestsFns,
} from "../../services/api/api-function/hospitalBloodRequestapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalBloodRequestState } from "../../types/interface/hospitalInterface/HospitalBlood.interface"
import type {
  BloodBankOption,
  BloodRequestBody,
  HospitalBloodRequest,
} from "../../types/type/hospitalType/HospitalBlood.type"

// CHANGED: new file, category slice pattern - replaces useState(hospitalBloodRequests)
const initialState: HospitalBloodRequestState = {
  requests: [],
  bloodBanks: [],
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
export const getBloodBanksForHospitalThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalBloodRequest/banks",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBanksForHospitalFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getHospitalBloodRequestsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalBloodRequest/list",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalBloodRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createHospitalBloodRequestThunk = createAsyncThunk<ApiResponse, BloodRequestBody, { rejectValue: ApiResponse }>(
  "hospitalBloodRequest/create",
  async (data, { rejectWithValue }) => {
    const response = await createHospitalBloodRequestFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const cancelHospitalBloodRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospitalBloodRequest/cancel",
  async (requestId, { rejectWithValue }) => {
    const response = await cancelHospitalBloodRequestFns(requestId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const getSavedRequest = (payload: ApiResponse) => (payload.data as { bloodRequest: HospitalBloodRequest }).bloodRequest

// ================= SLICE =================
const hospitalBloodRequestSlice = createSlice({
  name: "hospitalBloodRequest",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getBloodBanksForHospitalThunk.fulfilled, (state, action) => {
        state.bloodBanks = (action.payload.data as { bloodBanks: BloodBankOption[] }).bloodBanks
      })

      .addCase(getHospitalBloodRequestsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalBloodRequestsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.requests = (action.payload.data as { bloodRequests: HospitalBloodRequest[] }).bloodRequests
      })
      .addCase(getHospitalBloodRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the blood requests."
      })

      // new request goes on top
      .addCase(createHospitalBloodRequestThunk.fulfilled, (state, action) => {
        state.requests = [getSavedRequest(action.payload), ...state.requests]
      })

      .addCase(cancelHospitalBloodRequestThunk.fulfilled, (state, action) => {
        const saved = getSavedRequest(action.payload)
        state.requests = state.requests.map((request) => (request.id === saved.id ? saved : request))
      })
  },
})

export default hospitalBloodRequestSlice.reducer
