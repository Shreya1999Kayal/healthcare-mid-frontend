import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getPublicCampDetailsFns, getPublicCampsFns } from "../../api/api-function/publicCampapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PublicCampState } from "../../types/interface/public/Blood.interface"
import type { CampView, PublicCamp, PublicCampDetails } from "../../types/type/public/Blood.type"

const initialState: PublicCampState = {
  camps: [],
  view: "upcoming",
  details: null,
  isLoading: false,
  isError: null,
}

export const getPublicCampsThunk = createAsyncThunk<ApiResponse, CampView, { rejectValue: ApiResponse }>(
  "publicCamp/list",
  async (view, { rejectWithValue }) => {
    const response = await getPublicCampsFns(view)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPublicCampDetailsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "publicCamp/details",
  async (id, { rejectWithValue }) => {
    const response = await getPublicCampDetailsFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const publicCampSlice = createSlice({
  name: "publicCamp",
  initialState,
  reducers: {
    // empty the list so old cards don't show under the new tab
    setPublicCampView: (state, action: PayloadAction<CampView>) => {
      state.view = action.payload
      state.camps = []
    },
    closePublicCampDetails: (state) => {
      state.details = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getPublicCampsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getPublicCampsThunk.fulfilled, (state, action) => {
        if (action.meta.arg !== state.view) return // answer of the other tab
        state.isLoading = false
        state.camps = (action.payload.data as { camps: PublicCamp[] }).camps
      })
      .addCase(getPublicCampsThunk.rejected, (state, action) => {
        if (action.meta.arg !== state.view) return
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load camps."
      })
      .addCase(getPublicCampDetailsThunk.fulfilled, (state, action) => {
        state.details = action.payload.data as PublicCampDetails
      })
  },
})

export const { setPublicCampView, closePublicCampDetails } = publicCampSlice.actions
export default publicCampSlice.reducer
