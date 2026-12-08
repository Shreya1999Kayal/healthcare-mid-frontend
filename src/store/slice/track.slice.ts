import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { getTrackTripFns, markTrackPickedUpFns, sendTrackLocationFns } from "../../services/api/api-function/track.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { TrackState } from "../../types/interface/TrackTrip.interface"
import type { ApiTrackTrip, TrackLocationBody } from "../../types/type/TrackTrip.type"

// CHANGED: new file, public driver page

const initialState: TrackState = {
  trip: null,
  isLoading: false,
  error: null,
  isClosed: false,
  isTracking: false,
  lastSentAt: null,
  gpsError: "",
}

const getTripFromResponse = (response: ApiResponse) => (response.data as { trip: ApiTrackTrip }).trip

// ================= THUNKS =================

export const getTrackTripThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "track/getTrip",
  async (token, { rejectWithValue }) => {
    const response = await getTrackTripFns(token)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const sendTrackLocationThunk = createAsyncThunk<ApiResponse, TrackLocationBody, { rejectValue: ApiResponse }>(
  "track/sendLocation",
  async (data, { rejectWithValue }) => {
    const response = await sendTrackLocationFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markTrackPickedUpThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "track/pickedUp",
  async (token, { rejectWithValue }) => {
    const response = await markTrackPickedUpFns(token)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const trackSlice = createSlice({
  name: "track",
  initialState,
  reducers: {
    setTracking: (state, action: PayloadAction<boolean>) => {
      state.isTracking = action.payload
      if (action.payload) state.gpsError = ""
    },
    setTrackGpsError: (state, action: PayloadAction<string>) => {
      state.gpsError = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTrackTripThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getTrackTripThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.trip = getTripFromResponse(action.payload)
      })
      .addCase(getTrackTripThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isClosed = action.payload?.statusCode === 404
        state.error = action.payload?.message ?? "Could not open this trip."
      })

      .addCase(sendTrackLocationThunk.fulfilled, (state, action) => {
        state.trip = getTripFromResponse(action.payload)
        state.lastSentAt = new Date().toISOString()
      })
      .addCase(sendTrackLocationThunk.rejected, (state, action) => {
        // 404 = hospital completed / patient cancelled -> stop GPS
        if (action.payload?.statusCode === 404) {
          state.isClosed = true
          state.isTracking = false
        }
      })

      .addCase(markTrackPickedUpThunk.fulfilled, (state, action) => {
        state.trip = getTripFromResponse(action.payload)
      })
  },
})

export const { setTracking, setTrackGpsError } = trackSlice.actions

export default trackSlice.reducer
