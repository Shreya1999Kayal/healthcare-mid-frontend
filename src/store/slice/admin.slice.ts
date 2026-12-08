import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  approveApplicationFns,
  getApplicationsFns,
  rejectApplicationFns,
} from "../../services/api/api-function/admin.function"
import { getApplicationsFromResponse, toIsoDay } from "../../services/helper/adminHelper/adminVerification.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminState } from "../../types/interface/adminInterface/AdminDashboard.interface"
import type { AdminReviewRequest, ApiAdminReview } from "../../types/type/adminType/AdminVerification.type"

const initialState: AdminState = {
  applications: [],
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
// not using try catch here, errors are already handled in admin.function.ts

export const getApplicationsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "admin/getApplications",
  async (_, { rejectWithValue }) => {
    const response = await getApplicationsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// approve or reject, decided by "decision"
export const reviewApplicationThunk = createAsyncThunk<ApiResponse, AdminReviewRequest, { rejectValue: ApiResponse }>(
  "admin/reviewApplication",
  async ({ applicantId, decision, remarks }, { rejectWithValue }) => {
    const response =
      decision === "approved"
        ? await approveApplicationFns(applicantId)
        : await rejectApplicationFns(applicantId, remarks.trim())

    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // list applications
      .addCase(getApplicationsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getApplicationsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.applications = getApplicationsFromResponse(action.payload)
      })
      .addCase(getApplicationsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the applications."
      })

      // approve / reject -> update only that application
      .addCase(reviewApplicationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(reviewApplicationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        const review = action.payload.data as ApiAdminReview
        state.applications = state.applications.map((application) =>
          application.applicantId === review.applicantId
            ? {
                ...application,
                status: review.status,
                reviewedOn: toIsoDay(review.reviewedOn),
                adminRemarks: review.adminRemarks,
              }
            : application,
        )
      })
      .addCase(reviewApplicationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not save the review."
      })
  },
})

export default adminSlice.reducer
