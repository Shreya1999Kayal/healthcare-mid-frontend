import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  getCampCollectionsFns,
  handOverCampCollectionFns,
  recountCampCollectionFns,
} from "../../api/api-function/campCollectionapi.function"
import { emptyCampCollectionCounts } from "../../constants/blood/campConstants/campCollection.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampCollectionState } from "../../types/interface/blood/campInterface/CampCollection.interface"
import type {
  CampCollection,
  CampCollectionCounts,
  CampCollectionFilter,
} from "../../types/type/blood/campType/CampCollection.type"

// CHANGED: real camp Collections (category slice pattern, same as campEvent.slice)
const initialState: CampCollectionState = {
  collections: [],
  counts: emptyCampCollectionCounts,
  filter: "all",
  busyId: null,
  isLoading: false,
  isError: null,
}

export const getCampCollectionsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "campCollection/getCollections",
  async (_, { rejectWithValue }) => {
    const response = await getCampCollectionsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const recountCampCollectionThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "campCollection/recount",
  async (id, { rejectWithValue }) => {
    const response = await recountCampCollectionFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const handOverCampCollectionThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "campCollection/handOver",
  async (id, { rejectWithValue }) => {
    const response = await handOverCampCollectionFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const campCollectionSlice = createSlice({
  name: "campCollection",
  initialState,
  reducers: {
    setCampCollectionFilter: (state, action: PayloadAction<CampCollectionFilter>) => {
      state.filter = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // get all
      .addCase(getCampCollectionsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getCampCollectionsThunk.fulfilled, (state, action) => {
        const data = action.payload.data as { collections: CampCollection[]; counts: CampCollectionCounts }
        state.isLoading = false
        state.collections = data.collections
        state.counts = data.counts
      })
      .addCase(getCampCollectionsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load collections."
      })

      // recount (page reloads the list after success, so counts stay right)
      .addCase(recountCampCollectionThunk.pending, (state, action) => {
        state.busyId = action.meta.arg
      })
      .addCase(recountCampCollectionThunk.fulfilled, (state) => {
        state.busyId = null
      })
      .addCase(recountCampCollectionThunk.rejected, (state) => {
        state.busyId = null
      })

      // hand over
      .addCase(handOverCampCollectionThunk.pending, (state, action) => {
        state.busyId = action.meta.arg
      })
      .addCase(handOverCampCollectionThunk.fulfilled, (state) => {
        state.busyId = null
      })
      .addCase(handOverCampCollectionThunk.rejected, (state) => {
        state.busyId = null
      })
  },
})

export const { setCampCollectionFilter } = campCollectionSlice.actions
export default campCollectionSlice.reducer
