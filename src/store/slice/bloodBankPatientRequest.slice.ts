import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  acceptBloodBankPatientRequestFns,
  cancelBloodBankPatientRequestFns, // CHANGED
  deliverBloodBankPatientRequestFns,
  dispatchBloodBankPatientRequestFns,
  getBloodBankPatientRequestsFns,
  rejectBloodBankPatientRequestFns,
} from "../../api/api-function/bloodBankPatientBloodRequestapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodBankPatientRequestState } from "../../types/interface/blood/bloodBankInterface/BloodBankRequest.interface"
import type { BloodBankPatientRequest } from "../../types/type/blood/bloodBankType/BloodBankRequest.type"

// CHANGED: new file, category slice pattern - requests that patients sent to this blood bank
const initialState: BloodBankPatientRequestState = {
  requests: [],
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
export const getBloodBankPatientRequestsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBankPatientRequest/list",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankPatientRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const acceptBloodBankPatientRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "bloodBankPatientRequest/accept",
  async (id, { rejectWithValue }) => {
    const response = await acceptBloodBankPatientRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const rejectBloodBankPatientRequestThunk = createAsyncThunk<
  ApiResponse,
  { id: string; reason: string },
  { rejectValue: ApiResponse }
>("bloodBankPatientRequest/reject", async (data, { rejectWithValue }) => {
  const response = await rejectBloodBankPatientRequestFns(data.id, data.reason)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// CHANGED: new - cancel after accepting
export const cancelBloodBankPatientRequestThunk = createAsyncThunk<
  ApiResponse,
  { id: string; reason: string },
  { rejectValue: ApiResponse }
>("bloodBankPatientRequest/cancelAccepted", async (data, { rejectWithValue }) => {
  const response = await cancelBloodBankPatientRequestFns(data.id, data.reason)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

export const dispatchBloodBankPatientRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "bloodBankPatientRequest/dispatch",
  async (id, { rejectWithValue }) => {
    const response = await dispatchBloodBankPatientRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deliverBloodBankPatientRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "bloodBankPatientRequest/deliver",
  async (id, { rejectWithValue }) => {
    const response = await deliverBloodBankPatientRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// replace the changed row in the list
const replaceRow = (state: BloodBankPatientRequestState, payload: ApiResponse) => {
  const saved = (payload.data as { bloodRequest: BloodBankPatientRequest }).bloodRequest
  state.requests = state.requests.map((request) => (request.id === saved.id ? saved : request))
}

// ================= SLICE =================
const bloodBankPatientRequestSlice = createSlice({
  name: "bloodBankPatientRequest",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getBloodBankPatientRequestsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankPatientRequestsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.requests = (action.payload.data as { bloodRequests: BloodBankPatientRequest[] }).bloodRequests
      })
      .addCase(getBloodBankPatientRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load patient blood requests."
      })

      .addCase(acceptBloodBankPatientRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
      .addCase(rejectBloodBankPatientRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
      // CHANGED: show the cancelled row without a refresh
      .addCase(cancelBloodBankPatientRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
      .addCase(dispatchBloodBankPatientRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
      .addCase(deliverBloodBankPatientRequestThunk.fulfilled, (state, action) => replaceRow(state, action.payload))
  },
})

export default bloodBankPatientRequestSlice.reducer
