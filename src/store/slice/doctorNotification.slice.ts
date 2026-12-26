import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  getDoctorNotificationsFns,
  getDoctorUnreadCountFns,
  markAllDoctorNotificationsReadFns,
  markDoctorNotificationReadFns,
} from "../../api/api-function/doctorNotificationapi.function"
import {
  getDoctorNotificationsFromResponse,
  getDoctorUnreadCountFromResponse,
  toDoctorNotificationType, // CHANGED
} from "../../services/helper/doctorHelper/doctorNotifications.helper"
import { ALL_TYPES } from "../../constants/doctorConstants/doctorNotifications.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorNotificationState } from "../../types/interface/doctorInterface/DoctorNotifications.interface"
import type { NotificationReadFilter, NotificationTypeFilter } from "../../types/type/doctorType/DoctorNotifications.type"
import type { DoctorNotification } from "../../types/type/doctorType/DoctorDashboard.type" // CHANGED: socket data type

// CHANGED: new file, category slice pattern (same as hospitalNotification.slice)
const initialState: DoctorNotificationState = {
  notifications: [],
  unreadCount: 0,
  readFilter: "all",
  typeFilter: ALL_TYPES,
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
export const getDoctorNotificationsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorNotification/list",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorNotificationsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getDoctorUnreadCountThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorNotification/unreadCount",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorUnreadCountFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markDoctorNotificationReadThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctorNotification/markRead",
  async (id, { rejectWithValue }) => {
    const response = await markDoctorNotificationReadFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markAllDoctorNotificationsReadThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorNotification/markAllRead",
  async (_, { rejectWithValue }) => {
    const response = await markAllDoctorNotificationsReadFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const doctorNotificationSlice = createSlice({
  name: "doctorNotification",
  initialState,
  reducers: {
    setDoctorNotificationReadFilter: (state, action: PayloadAction<NotificationReadFilter>) => {
      state.readFilter = action.payload
    },
    setDoctorNotificationTypeFilter: (state, action: PayloadAction<NotificationTypeFilter>) => {
      state.typeFilter = action.payload
    },
    resetDoctorNotificationFilters: (state) => {
      state.readFilter = "all"
      state.typeFilter = ALL_TYPES
    },
    // CHANGED: Socket.IO "notification" event -> new item on top + bell +1
    addLiveDoctorNotification: (state, action: PayloadAction<DoctorNotification>) => {
      const item = { ...action.payload, type: toDoctorNotificationType(action.payload.type) }
      state.notifications = [item, ...state.notifications]
      state.unreadCount = state.unreadCount + 1
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- list ----------
      .addCase(getDoctorNotificationsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getDoctorNotificationsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.notifications = getDoctorNotificationsFromResponse(action.payload)
      })
      .addCase(getDoctorNotificationsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load notifications."
      })

      // ---------- bell count ----------
      .addCase(getDoctorUnreadCountThunk.fulfilled, (state, action) => {
        state.unreadCount = getDoctorUnreadCountFromResponse(action.payload)
      })

      // ---------- mark one read ---------- (action.meta.arg = the id we sent)
      .addCase(markDoctorNotificationReadThunk.fulfilled, (state, action) => {
        const item = state.notifications.find((notification) => notification.id === action.meta.arg)
        if (item && !item.isRead) {
          item.isRead = true
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })

      // ---------- mark all read ----------
      .addCase(markAllDoctorNotificationsReadThunk.fulfilled, (state) => {
        state.notifications.forEach((notification) => {
          notification.isRead = true
        })
        state.unreadCount = 0
      })
  },
})

export const {
  setDoctorNotificationReadFilter,
  setDoctorNotificationTypeFilter,
  resetDoctorNotificationFilters,
  addLiveDoctorNotification, // CHANGED
} = doctorNotificationSlice.actions

export default doctorNotificationSlice.reducer