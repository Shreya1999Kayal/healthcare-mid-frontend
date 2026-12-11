import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  acceptPatientBloodRequestFns,
  deliverPatientBloodRequestFns,
  dispatchPatientBloodRequestFns,
  getHospitalPatientBloodRequestsFns,
  rejectPatientBloodRequestFns,
} from "../../services/api/api-function/hospitalPatientBloodRequestapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalPatientBloodRequestState } from "../../types/interface/hospitalInterface/HospitalBlood.interface"
import type { HospitalPatientBloodRequest } from "../../types/type/hospitalType/HospitalBlood.type"

// CHANGED: new file, category slice pattern - requests that patients sent to this hospital
const initialState: HospitalPatientBloodRequestState = {
  requests: [],
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
export const getHospitalPatientBloodRequestsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalPatientBloodRequest/list",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalPatientBloodRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const acceptPatientBloodRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospitalPatientBloodRequest/accept",
  async (id, { rejectWithValue }) => {
    const response = await acceptPatientBloodRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const rejectPatientBloodRequestThunk = createAsyncThunk<
  ApiResponse,
  { id: string; reason: string },
  { rejectValue: ApiResponse }
>("hospitalPatientBloodRequest/reject", async (data, { rejectWithValue }) => {
  const response = await rejectPatientBloodRequestFns(data.id, data.reason)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

export const dispatchPatientBloodRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospitalPatientBloodRequest/dispatch",
  async (id, { rejectWithValue }) => {
    const response = await dispatchPatientBloodRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deliverPatientBloodRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospitalPatientBloodRequest/deliver",
  async (id, { rejectWithValue }) => {
    const response = await deliverPatientBloodRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const getSavedRequest = (payload: ApiResponse) =>
  (payload.data as { bloodRequest: HospitalPatientBloodRequest }).bloodRequest

// replace the changed row in the list
const replaceRow = (state: HospitalPatientBloodRequestState, payload: ApiResponse) => {
  const saved = getSavedRequest(payload)
  state.requests = state.requests.map((request) => (request.id === saved.id ? saved : request))
}

// ================= SLICE =================
const hospitalPatientBloodRequestSlice = createSlice({
  name: "hospitalPatientBloodRequest",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getHospitalPatientBloodRequestsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalPatientBloodRequestsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.requests = (action.payload.data as { bloodRequests: HospitalPatientBloodRequest[] }).bloodRequests
      })
      .addCase(getHospitalPatientBloodRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load patient blood requests."
      })

      .addCase(acceptPatientBloodRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
      .addCase(rejectPatientBloodRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
      .addCase(dispatchPatientBloodRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
      .addCase(deliverPatientBloodRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
  },
})

export default hospitalPatientBloodRequestSlice.reducer
