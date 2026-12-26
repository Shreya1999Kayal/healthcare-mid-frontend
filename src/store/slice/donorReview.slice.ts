import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getDonorReviewsFns } from "../../api/api-function/donorReviewapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonorReview } from "../../types/type/blood/donorType/DonorReview.type"

type State = { reviews: DonorReview[]; isLoading: boolean; error: string }
const initialState: State = { reviews: [], isLoading: false, error: "" }

export const getDonorReviewsThunk = createAsyncThunk<DonorReview[], void, { rejectValue: string }>(
  "donorReviews/getMine",
  async (_, { rejectWithValue }) => {
    const response: ApiResponse = await getDonorReviewsFns()
    if (!response.success) return rejectWithValue(response.message)
    const data = response.data as { reviews?: DonorReview[] } | undefined
    return data?.reviews ?? []
  },
)

const donorReviewSlice = createSlice({
  name: "donorReviews",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getDonorReviewsThunk.pending, (state) => { state.isLoading = true; state.error = "" })
      .addCase(getDonorReviewsThunk.fulfilled, (state, action) => { state.isLoading = false; state.reviews = action.payload })
      .addCase(getDonorReviewsThunk.rejected, (state, action) => { state.isLoading = false; state.error = action.payload ?? "Could not load donor reviews." })
  },
})

export default donorReviewSlice.reducer
