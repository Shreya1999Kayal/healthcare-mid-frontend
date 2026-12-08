import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  getMyNotificationsFns,
  getUnreadCountFns,
  markAllNotificationsReadFns,
  markNotificationReadFns,
} from "../../services/api/api-function/patient.function"
import {
  getNotificationsFromResponse,
  getUnreadCountFromResponse,
} from "../../services/helper/patientHelper/patientDashboard.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientNotificationState } from "../../types/interface/patientInterface/PatientNotification.interface"
import type { PatientNotificationFilter } from "../../types/type/patientType/PatientDashboard.type"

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
  },
  extraReducers: (builder) => {
    builder
      // ---------- list ----------
      .addCase(getMyNotificationsThunk.pending, (state) => {
        state.isLoading = true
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

export const { setNotificationFilter } = patientNotificationSlice.actions

export default patientNotificationSlice.reducer
