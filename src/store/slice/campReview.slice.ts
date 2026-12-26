import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  createCampReviewFns,
  getMyCampReviewsFns,
  getReviewableCampsFns,
} from "../../api/api-function/campReviewapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampReviewState } from "../../types/interface/blood/campInterface/CampReview.interface"
import type {
  CampReviewItem,
  CampReviewPayload,
  CampReviewRole,
  CampReviewTab,
  MyCampReview,
} from "../../types/type/blood/campType/CampReview.type"

// CHANGED: new file - used by the donor and the blood bank Reviews pages
const initialState: CampReviewState = {
  tab: "received",
  reviewable: [],
  myReviews: [],
  target: null,
  rating: 0,
  comment: "",
  formError: "",
  isLoading: false,
  isSaving: false,
  isError: null,
}

export const getReviewableCampsThunk = createAsyncThunk<ApiResponse, CampReviewRole, { rejectValue: ApiResponse }>(
  "campReview/reviewable",
  async (role, { rejectWithValue }) => {
    const response = await getReviewableCampsFns(role)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getMyCampReviewsThunk = createAsyncThunk<ApiResponse, CampReviewRole, { rejectValue: ApiResponse }>(
  "campReview/mine",
  async (role, { rejectWithValue }) => {
    const response = await getMyCampReviewsFns(role)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createCampReviewThunk = createAsyncThunk<
  ApiResponse,
  { role: CampReviewRole; data: CampReviewPayload },
  { rejectValue: ApiResponse }
>("campReview/create", async ({ role, data }, { rejectWithValue }) => {
  const response = await createCampReviewFns(role, data)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

const campReviewSlice = createSlice({
  name: "campReview",
  initialState,
  reducers: {
    setCampReviewTab: (state, action: PayloadAction<CampReviewTab>) => {
      state.tab = action.payload
    },
    openCampReview: (state, action: PayloadAction<CampReviewItem>) => {
      state.target = action.payload
      state.rating = 0
      state.comment = ""
      state.formError = ""
    },
    closeCampReview: (state) => {
      state.target = null
      state.formError = ""
    },
    setCampReviewRating: (state, action: PayloadAction<number>) => {
      state.rating = action.payload
      state.formError = ""
    },
    setCampReviewComment: (state, action: PayloadAction<string>) => {
      state.comment = action.payload
      state.formError = ""
    },
    setCampReviewError: (state, action: PayloadAction<string>) => {
      state.formError = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // camps I can review (donor API sends "camps", bank API sends "handovers")
      .addCase(getReviewableCampsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getReviewableCampsThunk.fulfilled, (state, action) => {
        const data = action.payload.data as { camps?: CampReviewItem[]; handovers?: CampReviewItem[] }
        state.isLoading = false
        state.reviewable = data.camps ?? data.handovers ?? []
      })
      .addCase(getReviewableCampsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load camps to review."
      })

      // my reviews
      .addCase(getMyCampReviewsThunk.fulfilled, (state, action) => {
        state.myReviews = (action.payload.data as { feedbacks: MyCampReview[] }).feedbacks
      })
      .addCase(getMyCampReviewsThunk.rejected, (state, action) => {
        state.isError = action.payload?.message ?? "Could not load your reviews."
      })

      // submit
      .addCase(createCampReviewThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(createCampReviewThunk.fulfilled, (state) => {
        state.isSaving = false
        state.target = null
      })
      .addCase(createCampReviewThunk.rejected, (state, action) => {
        state.isSaving = false // form stays open
        state.formError = action.payload?.message ?? "Could not send the review."
      })
  },
})

export const {
  setCampReviewTab,
  openCampReview,
  closeCampReview,
  setCampReviewRating,
  setCampReviewComment,
  setCampReviewError,
} = campReviewSlice.actions
export default campReviewSlice.reducer
