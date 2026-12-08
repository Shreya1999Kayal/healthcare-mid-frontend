import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getHospitalReviewsFns } from "../../services/api/api-function/hospitalReviewapi.function"
import { emptyHospitalReviewSummary } from "../../constants/hospitalConstants/hospitalReview.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalReviewState } from "../../types/interface/hospitalInterface/HospitalReview.interface"
import type {
  HospitalApiReview,
  HospitalReviewStarFilter,
  HospitalReviewSummary,
} from "../../types/type/hospitalType/HospitalReview.type"

// CHANGED: new file, category slice pattern (same as hospitalAppointment.slice)
const initialState: HospitalReviewState = {
  isLoading: false,
  isError: null,
  reviews: [], // filled only from the API
  summary: emptyHospitalReviewSummary,
  stars: "all",
}

// ================= THUNKS =================
export const getHospitalReviewsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalReview/list",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalReviewsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const hospitalReviewSlice = createSlice({
  name: "hospitalReview",
  initialState,
  reducers: {
    setReviewStars: (state, action: PayloadAction<HospitalReviewStarFilter>) => {
      state.stars = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getHospitalReviewsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalReviewsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const data = action.payload.data as { reviews: HospitalApiReview[]; summary: HospitalReviewSummary }
        state.reviews = data.reviews
        state.summary = data.summary
      })
      .addCase(getHospitalReviewsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the reviews."
      })
  },
})

export const { setReviewStars } = hospitalReviewSlice.actions

export default hospitalReviewSlice.reducer
