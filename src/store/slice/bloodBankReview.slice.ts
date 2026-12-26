import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getBloodBankReviewsFns } from "../../api/api-function/bloodBankReviewapi.function"
import { emptyBloodBankReviewSummary } from "../../constants/blood/bloodBankConstants/bloodBankReview.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodBankReviewState } from "../../types/interface/blood/bloodBankInterface/BloodBankReview.interface"
import type {
  BloodBankReview,
  BloodBankReviewSummary,
  ReviewStarFilter,
} from "../../types/type/blood/bloodBankType/BloodBankReview.type"

// CHANGED: new file, category slice pattern (same as hospitalReview.slice)
const initialState: BloodBankReviewState = {
  isLoading: false,
  isError: null,
  reviews: [], // filled only from the API
  summary: emptyBloodBankReviewSummary,
  stars: "all",
}

// ================= THUNKS =================
export const getBloodBankReviewsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBankReview/list",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankReviewsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const bloodBankReviewSlice = createSlice({
  name: "bloodBankReview",
  initialState,
  reducers: {
    setBloodReviewStars: (state, action: PayloadAction<ReviewStarFilter>) => {
      state.stars = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBloodBankReviewsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankReviewsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = action.payload.data as { reviews: BloodBankReview[]; summary: BloodBankReviewSummary }
        state.reviews = data.reviews
        state.summary = data.summary
      })
      .addCase(getBloodBankReviewsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the reviews."
      })
  },
})

export const { setBloodReviewStars } = bloodBankReviewSlice.actions

export default bloodBankReviewSlice.reducer
