import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getDonorVerificationFns, saveDonorVerificationFns } from "../../api/api-function/donor.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonorVerification } from "../../types/type/blood/donorType/DonorVerification.type"

type VerificationReply = ApiResponse & { data?: { verification?: DonorVerification } }
type DonorVerificationState = {
  verification: DonorVerification | null
  isLoading: boolean
  isSubmitting: boolean
  error: string | null
}

const getVerification = (response: VerificationReply) => response.data?.verification

export const fetchDonorVerification = createAsyncThunk<DonorVerification, void, { rejectValue: string }>(
  "donorVerification/fetch",
  async (_, { rejectWithValue }) => {
    const response = await getDonorVerificationFns() as VerificationReply
    const verification = getVerification(response)
    if (!response.success || !verification) return rejectWithValue(response.message || "Could not load donor verification.")
    return verification
  },
)

export const saveDonorVerification = createAsyncThunk<
  DonorVerification,
  { formData: FormData; resubmit: boolean },
  { rejectValue: string }
>("donorVerification/save", async ({ formData, resubmit }, { rejectWithValue }) => {
  const response = await saveDonorVerificationFns(formData, resubmit) as VerificationReply
  const verification = getVerification(response)
  if (!response.success || !verification) return rejectWithValue(response.message || "Could not submit donor verification.")
  return verification
})

const initialState: DonorVerificationState = {
  verification: null,
  isLoading: false,
  isSubmitting: false,
  error: null,
}

const donorVerificationSlice = createSlice({
  name: "donorVerification",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDonorVerification.pending, (state) => {
        state.isLoading = true
        // CHANGED: keep the old data while reloading, so the page and a half-filled form stay
        if (!state.verification) state.error = null
      })
      .addCase(fetchDonorVerification.fulfilled, (state, action) => {
        state.isLoading = false
        state.verification = action.payload
      })
      .addCase(fetchDonorVerification.rejected, (state, action) => {
        state.isLoading = false
        // CHANGED: a failed background check shows no error
        if (!state.verification) state.error = action.payload ?? action.error.message ?? "Could not load donor verification."
      })
      .addCase(saveDonorVerification.pending, (state) => {
        state.isSubmitting = true
        state.error = null
      })
      .addCase(saveDonorVerification.fulfilled, (state, action) => {
        state.isSubmitting = false
        state.verification = action.payload
      })
      .addCase(saveDonorVerification.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload ?? action.error.message ?? "Could not submit donor verification."
      })
  },
})

export default donorVerificationSlice.reducer
