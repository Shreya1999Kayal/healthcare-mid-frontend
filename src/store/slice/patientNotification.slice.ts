import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  getMyNotificationsFns,
  getUnreadCountFns,
  markAllNotificationsReadFns,
  markNotificationReadFns,
} from "../../api/api-function/patient.function"
import {
  getNotificationsFromResponse,
  getUnreadCountFromResponse,
} from "../../services/helper/patientHelper/patientDashboard.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientNotificationState } from "../../types/interface/patientInterface/PatientNotification.interface"
import type { PatientNotification, PatientNotificationFilter } from "../../types/type/patientType/PatientDashboard.type" // CHANGED: + PatientNotification

// CHANGED: new file, patient Notifications (same pattern as patientFollowUp.slice)

const initialState: PatientNotificationState = {
  notifications: [],
  unreadCount: 0,
  filter: "all",
  isLoading: false,
  error: null,
}

// ================= THUNKS =================

export const getMyNotificationsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientNotification/getMyNotifications",
  async (_, { rejectWithValue }) => {
    const response = await getMyNotificationsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getUnreadCountThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientNotification/getUnreadCount",
  async (_, { rejectWithValue }) => {
    const response = await getUnreadCountFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markNotificationReadThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientNotification/markRead",
  async (id, { rejectWithValue }) => {
    const response = await markNotificationReadFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markAllNotificationsReadThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientNotification/markAllRead",
  async (_, { rejectWithValue }) => {
    const response = await markAllNotificationsReadFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientNotificationSlice = createSlice({
  name: "patientNotification",
  initialState,
  reducers: {
    setNotificationFilter: (state, action: PayloadAction<PatientNotificationFilter>) => {
      state.filter = action.payload
    },
    // CHANGED: Socket.IO "notification" event -> new item on top + bell/sidebar +1 (same as addLiveDoctorNotification)
    addLivePatientNotification: (state, action: PayloadAction<PatientNotification>) => {
      // already in the list (can happen after a reconnect) -> do nothing
      const already = state.notifications.find((notification) => notification.id === action.payload.id)
      if (already) return

      state.notifications = [action.payload, ...state.notifications].slice(0, 50) // backend also keeps newest 50
      state.unreadCount = state.unreadCount + 1
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- list ----------
      .addCase(getMyNotificationsThunk.pending, (state) => {
        if (state.notifications.length === 0) state.isLoading = true // CHANGED: no "Loading..." flash every minute
        state.error = null
      })
      .addCase(getMyNotificationsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.notifications = getNotificationsFromResponse(action.payload)
      })
      .addCase(getMyNotificationsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load notifications."
      })

      // ---------- bell count ----------
      .addCase(getUnreadCountThunk.fulfilled, (state, action) => {
        state.unreadCount = getUnreadCountFromResponse(action.payload)
      })

      // ---------- mark one read ----------
      // action.meta.arg = the id we sent
      .addCase(markNotificationReadThunk.fulfilled, (state, action) => {
        const item = state.notifications.find((notification) => notification.id === action.meta.arg)
        if (item && !item.isRead) {
          item.isRead = true
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })

      // ---------- mark all read ----------
      .addCase(markAllNotificationsReadThunk.fulfilled, (state) => {
        state.notifications.forEach((notification) => {
          notification.isRead = true
        })
        state.unreadCount = 0
      })
  },
})

// CHANGED: + addLivePatientNotification
export const { setNotificationFilter, addLivePatientNotification } = patientNotificationSlice.actions

export default patientNotificationSlice.reducer
