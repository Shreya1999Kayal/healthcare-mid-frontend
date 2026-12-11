import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { adminFeedbackListFns, adminFeedbackModerateFns } from "../../services/api/api-function/adminFeedbackapi.function"
import { getFeedbacksFromResponse } from "../../services/helper/adminHelper/adminManagement.helper"
import { ADMIN_ALL } from "../../constants/adminConstants/adminManagement.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminFeedbackState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type {
  AdminFeedbackListParams,
  AdminFeedbackModerateParams,
} from "../../types/type/adminType/AdminManagement.type"

// CHANGED: new file, category slice pattern (like adminEmergency.slice)
const initialState: AdminFeedbackState = {
  isLoading: false,
  isSaving: false,
  isError: null,
  reviews: [],
  stats: { pending: 0, approved: 0, rejected: 0 },
  filters: {
    status: "pending",
    target: ADMIN_ALL,
    search: "",
  },
  rejectId: "",
  message: "",
}

// ================= THUNKS =================
// to view reviews
export const getAdminFeedbackThunk = createAsyncThunk<ApiResponse, AdminFeedbackListParams, { rejectValue: ApiResponse }>(
  "adminFeedback/list",
  async (params, { rejectWithValue }) => {
    const response = await adminFeedbackListFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// to approve / reject one review
export const moderateAdminFeedbackThunk = createAsyncThunk<ApiResponse, AdminFeedbackModerateParams, { rejectValue: ApiResponse }>(
  "adminFeedback/moderate",
  async (params, { rejectWithValue }) => {
    const response = await adminFeedbackModerateFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminFeedbackSlice = createSlice({
  name: "adminFeedback",
  initialState,
  reducers: {
    setTab: (state, action) => {
      state.filters.status = action.payload
      state.message = ""
    },
    setTarget: (state, action) => {
      state.filters.target = action.payload
    },
    setSearch: (state, action) => {
      state.filters.search = action.payload
    },
    openReject: (state, action) => {
      state.rejectId = action.payload
      state.message = ""
      state.isError = null
    },
    closeReject: (state) => {
      state.rejectId = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // ----- list -----
      .addCase(getAdminFeedbackThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminFeedbackThunk.fulfilled, (state, action) => {
        const { feedbacks, stats } = getFeedbacksFromResponse(action.payload)
        state.isLoading = false
        state.reviews = feedbacks
        state.stats = stats
      })
      .addCase(getAdminFeedbackThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the reviews."
      })
      // ----- approve / reject -----
      .addCase(moderateAdminFeedbackThunk.pending, (state) => {
        state.isSaving = true
        state.isError = null
        state.message = ""
      })
      .addCase(moderateAdminFeedbackThunk.fulfilled, (state, action) => {
        state.isSaving = false
        state.rejectId = ""
        state.message = action.payload.message // "Review approved successfully."
      })
      .addCase(moderateAdminFeedbackThunk.rejected, (state, action) => {
        state.isSaving = false
        state.isError = action.payload?.message ?? "Could not update the review."
      })
  },
})

export const { setTab, setTarget, setSearch, openReject, closeReject } = adminFeedbackSlice.actions

export default adminFeedbackSlice.reducer
