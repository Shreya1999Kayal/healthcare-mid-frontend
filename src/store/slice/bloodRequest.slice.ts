import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  acceptBloodRequestFns,
  cancelBloodRequestFns, // CHANGED
  deliverBloodRequestFns,
  getBloodBankRequestsFns,
  rejectBloodRequestFns,
} from "../../api/api-function/bloodBank.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodRequestState } from "../../types/interface/blood/bloodBankInterface/BloodBankRequest.interface"
import type { BloodBankRequest } from "../../types/type/blood/bloodBankType/BloodBankRequest.type"

// CHANGED: new file, category slice pattern - real requests replace the mock bloodBankRequests
const initialState: BloodRequestState = {
  requests: [],
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
export const getBloodBankRequestsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodRequest/list",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const acceptBloodRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "bloodRequest/accept",
  async (requestId, { rejectWithValue }) => {
    const response = await acceptBloodRequestFns(requestId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const rejectBloodRequestThunk = createAsyncThunk<
  ApiResponse,
  { requestId: string; reason: string },
  { rejectValue: ApiResponse }
>("bloodRequest/reject", async ({ requestId, reason }, { rejectWithValue }) => {
  const response = await rejectBloodRequestFns(requestId, reason)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// CHANGED: new - cancel after accepting
export const cancelAcceptedBloodRequestThunk = createAsyncThunk<
  ApiResponse,
  { requestId: string; reason: string },
  { rejectValue: ApiResponse }
>("bloodRequest/cancelAccepted", async ({ requestId, reason }, { rejectWithValue }) => {
  const response = await cancelBloodRequestFns(requestId, reason)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

export const deliverBloodRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "bloodRequest/deliver",
  async (requestId, { rejectWithValue }) => {
    const response = await deliverBloodRequestFns(requestId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// saved request from the API replaces the old one in the list
const replaceRequest = (requests: BloodBankRequest[], payload: ApiResponse) => {
  const saved = (payload.data as { bloodRequest: BloodBankRequest }).bloodRequest
  return requests.map((request) => (request.id === saved.id ? saved : request))
}

// ================= SLICE =================
const bloodRequestSlice = createSlice({
  name: "bloodRequest",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getBloodBankRequestsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankRequestsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.requests = (action.payload.data as { bloodRequests: BloodBankRequest[] }).bloodRequests
      })
      .addCase(getBloodBankRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the requests."
      })

      .addCase(acceptBloodRequestThunk.fulfilled, (state, action) => {
        state.requests = replaceRequest(state.requests, action.payload)
      })
      .addCase(rejectBloodRequestThunk.fulfilled, (state, action) => {
        state.requests = replaceRequest(state.requests, action.payload)
      })
      // CHANGED: show the cancelled row without a refresh
      .addCase(cancelAcceptedBloodRequestThunk.fulfilled, (state, action) => {
        state.requests = replaceRequest(state.requests, action.payload)
      })
      .addCase(deliverBloodRequestThunk.fulfilled, (state, action) => {
        state.requests = replaceRequest(state.requests, action.payload)
      })
  },
})

export default bloodRequestSlice.reducer
