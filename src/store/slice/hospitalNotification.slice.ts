import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  getHospitalNotificationsFns,
  getHospitalUnreadCountFns,
  markAllHospitalNotificationsReadFns,
  markHospitalNotificationReadFns,
} from "../../services/api/api-function/hospitalNotificationapi.function"
import {
  getHospitalNotificationsFromResponse,
  getHospitalUnreadCountFromResponse,
  toHospitalNotificationType, // CHANGED
} from "../../services/helper/hospitalHelper/hospitalNotification.helper"
import type { HospitalNotification } from "../../types/type/hospitalType/HospitalDashboard.type" // CHANGED
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalNotificationState } from "../../types/interface/hospitalInterface/HospitalNotification.interface"
import type { HospitalNotificationFilter } from "../../types/type/hospitalType/HospitalNotification.type"

// CHANGED: new file, category slice pattern (same as patientNotification.slice)
const initialState: HospitalNotificationState = {
  notifications: [],
  unreadCount: 0,
  filter: "all",
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
export const getHospitalNotificationsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalNotification/list",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalNotificationsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getHospitalUnreadCountThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalNotification/unreadCount",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalUnreadCountFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markHospitalNotificationReadThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospitalNotification/markRead",
  async (id, { rejectWithValue }) => {
    const response = await markHospitalNotificationReadFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markAllHospitalNotificationsReadThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalNotification/markAllRead",
  async (_, { rejectWithValue }) => {
    const response = await markAllHospitalNotificationsReadFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const hospitalNotificationSlice = createSlice({
  name: "hospitalNotification",
  initialState,
  reducers: {
    setHospitalNotificationFilter: (state, action: PayloadAction<HospitalNotificationFilter>) => {
      state.filter = action.payload
    },
    // CHANGED: Socket.IO "notification" event -> new item on top + bell +1
    // (same shape as the API, so no mapping except the type)
    addLiveHospitalNotification: (state, action: PayloadAction<HospitalNotification>) => {
      const item = { ...action.payload, type: toHospitalNotificationType(action.payload.type) }
      state.notifications = [item, ...state.notifications]
      state.unreadCount = state.unreadCount + 1
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- list ----------
      .addCase(getHospitalNotificationsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalNotificationsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.notifications = getHospitalNotificationsFromResponse(action.payload)
      })
      .addCase(getHospitalNotificationsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load notifications."
      })

      // ---------- bell count ----------
      .addCase(getHospitalUnreadCountThunk.fulfilled, (state, action) => {
        state.unreadCount = getHospitalUnreadCountFromResponse(action.payload)
      })

      // ---------- mark one read ---------- (action.meta.arg = the id we sent)
      .addCase(markHospitalNotificationReadThunk.fulfilled, (state, action) => {
        const item = state.notifications.find((notification) => notification.id === action.meta.arg)
        if (item && !item.isRead) {
          item.isRead = true
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })

      // ---------- mark all read ----------
      .addCase(markAllHospitalNotificationsReadThunk.fulfilled, (state) => {
        state.notifications.forEach((notification) => {
          notification.isRead = true
        })
        state.unreadCount = 0
      })
  },
})

export const { setHospitalNotificationFilter, addLiveHospitalNotification } = hospitalNotificationSlice.actions // CHANGED

export default hospitalNotificationSlice.reducer
