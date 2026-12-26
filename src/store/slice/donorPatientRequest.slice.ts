import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  acceptDonorBloodRequestFns,
  cancelDonorBloodRequestFns, // CHANGED
  getDonorBloodRequestsFns,
  markDonorBloodRequestDonatedFns,
  rejectDonorBloodRequestFns,
} from "../../api/api-function/donor.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonorPatientRequest } from "../../types/type/blood/donorType/DonorPatientRequest.type"

export type DonorPatientRequestTab = "pending" | "accepted" | "donated" | "rejected" | "expired"

type State = {
  requests: DonorPatientRequest[]
  selectedTab: DonorPatientRequestTab
  isLoading: boolean
  isSubmitting: boolean
  error: string
}

const initialState: State = { requests: [], selectedTab: "pending", isLoading: false, isSubmitting: false, error: "" }

const responseRequest = (response: ApiResponse) =>
  (response.data as { bloodRequest?: DonorPatientRequest } | undefined)?.bloodRequest

export const getDonorPatientRequestsThunk = createAsyncThunk<DonorPatientRequest[], void, { rejectValue: string }>(
  "donorPatientRequests/list",
  async (_, { rejectWithValue }) => {
    const response = await getDonorBloodRequestsFns()
    if (!response.success) return rejectWithValue(response.message)
    return (response.data as { bloodRequests?: DonorPatientRequest[] } | undefined)?.bloodRequests ?? []
  },
)

export const acceptDonorPatientRequestThunk = createAsyncThunk<DonorPatientRequest, string, { rejectValue: string }>(
  "donorPatientRequests/accept",
  async (id, { rejectWithValue }) => {
    const response = await acceptDonorBloodRequestFns(id)
    if (!response.success) return rejectWithValue(response.message)
    const request = responseRequest(response)
    return request ?? rejectWithValue("The server did not return the updated request.")
  },
)

export const rejectDonorPatientRequestThunk = createAsyncThunk<DonorPatientRequest, { id: string; reason: string }, { rejectValue: string }>(
  "donorPatientRequests/reject",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await rejectDonorBloodRequestFns(id, reason)
    if (!response.success) return rejectWithValue(response.message)
    const request = responseRequest(response)
    return request ?? rejectWithValue("The server did not return the updated request.")
  },
)

// CHANGED: cancel after accepting
export const cancelDonorPatientRequestThunk = createAsyncThunk<DonorPatientRequest, { id: string; reason: string }, { rejectValue: string }>(
  "donorPatientRequests/cancel",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await cancelDonorBloodRequestFns(id, reason)
    if (!response.success) return rejectWithValue(response.message)
    const request = responseRequest(response)
    return request ?? rejectWithValue("The server did not return the updated request.")
  },
)

export const markDonorPatientRequestDonatedThunk = createAsyncThunk<DonorPatientRequest, string, { rejectValue: string }>(
  "donorPatientRequests/donated",
  async (id, { rejectWithValue }) => {
    const response = await markDonorBloodRequestDonatedFns(id)
    if (!response.success) return rejectWithValue(response.message)
    const request = responseRequest(response)
    return request ?? rejectWithValue("The server did not return the updated request.")
  },
)

const replaceRequest = (state: State, request: DonorPatientRequest) => {
  state.requests = state.requests.map((item) => item.id === request.id ? request : item)
}

const donorPatientRequestSlice = createSlice({
  name: "donorPatientRequests",
  initialState,
  reducers: {
    setDonorPatientRequestTab(state, action: PayloadAction<DonorPatientRequestTab>) {
      state.selectedTab = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDonorPatientRequestsThunk.pending, (state) => { state.isLoading = true; state.error = "" })
      .addCase(getDonorPatientRequestsThunk.fulfilled, (state, action) => { state.isLoading = false; state.requests = action.payload })
      .addCase(getDonorPatientRequestsThunk.rejected, (state, action) => { state.isLoading = false; state.error = action.payload ?? "Could not load patient requests." })
      .addCase(acceptDonorPatientRequestThunk.pending, (state) => { state.isSubmitting = true; state.error = "" })
      .addCase(acceptDonorPatientRequestThunk.fulfilled, (state, action) => { state.isSubmitting = false; replaceRequest(state, action.payload) })
      .addCase(acceptDonorPatientRequestThunk.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload ?? "Could not accept this request." })
      .addCase(rejectDonorPatientRequestThunk.pending, (state) => { state.isSubmitting = true; state.error = "" })
      .addCase(rejectDonorPatientRequestThunk.fulfilled, (state, action) => { state.isSubmitting = false; replaceRequest(state, action.payload) })
      .addCase(rejectDonorPatientRequestThunk.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload ?? "Could not reject this request." })
      // CHANGED: cancel after accepting
      .addCase(cancelDonorPatientRequestThunk.pending, (state) => { state.isSubmitting = true; state.error = "" })
      .addCase(cancelDonorPatientRequestThunk.fulfilled, (state, action) => { state.isSubmitting = false; replaceRequest(state, action.payload) })
      .addCase(cancelDonorPatientRequestThunk.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload ?? "Could not cancel this request." })
      .addCase(markDonorPatientRequestDonatedThunk.pending, (state) => { state.isSubmitting = true; state.error = "" })
      .addCase(markDonorPatientRequestDonatedThunk.fulfilled, (state, action) => { state.isSubmitting = false; replaceRequest(state, action.payload) })
      .addCase(markDonorPatientRequestDonatedThunk.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload ?? "Could not record this donation." })
  },
})

export const { setDonorPatientRequestTab } = donorPatientRequestSlice.actions
export default donorPatientRequestSlice.reducer
