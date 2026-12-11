import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getDoctorReviewsFns } from "../../services/api/api-function/doctorReviewapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorReviewState } from "../../types/interface/doctorInterface/DoctorReviews.interface"
import type { DoctorReview, ReviewSort, ReviewStarFilter } from "../../types/type/doctorType/DoctorReviews.type"

// CHANGED: new file, category slice pattern (same as hospitalReview.slice)
const initialState: DoctorReviewState = {
  isLoading: false,
  isError: null,
  reviews: [], // filled only from the API
  stars: "all",
  sort: "newest",
}

// ================= THUNKS =================
export const getDoctorReviewsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorReview/list",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorReviewsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const doctorReviewSlice = createSlice({
  name: "doctorReview",
  initialState,
  reducers: {
    // CHANGED: replaces useState for the star tabs
    setReviewStars: (state, action: PayloadAction<ReviewStarFilter>) => {
      state.stars = action.payload
    },
    // CHANGED: replaces useState for the sort select
    setReviewSort: (state, action: PayloadAction<ReviewSort>) => {
      state.sort = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDoctorReviewsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getDoctorReviewsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = action.payload.data as { reviews: DoctorReview[] }
        state.reviews = data.reviews
      })
      .addCase(getDoctorReviewsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the reviews."
      })
  },
})

export const { setReviewStars, setReviewSort } = doctorReviewSlice.actions

export default doctorReviewSlice.reducer
