import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  getBloodBankNotificationsFns,
  getBloodBankUnreadCountFns,
  markAllBloodBankNotificationsReadFns,
  markBloodBankNotificationReadFns,
} from "../../api/api-function/bloodBankNotificationapi.function"
import {
  getBloodBankNotificationsFromResponse,
  getBloodBankUnreadCountFromResponse,
  toBloodBankNotification,
} from "../../services/helper/blood/bloodBankHelper/bloodBankNotification.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodBankNotificationState } from "../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import type { BloodBankNotificationApi, BloodBankNotificationFilter } from "../../types/type/blood/bloodBankType/BloodBankDashboard.type" // CHANGED: + BloodBankNotificationFilter

// CHANGED: new file, category slice pattern (same as hospitalNotification.slice)
const initialState: BloodBankNotificationState = {
  notifications: [],
  unreadCount: 0,
  filter: "all", // CHANGED: default tab
  isLoading: false,
  isError: null,
}

// ================= THUNKS =================
export const getBloodBankNotificationsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBankNotification/list",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankNotificationsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getBloodBankUnreadCountThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBankNotification/unreadCount",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankUnreadCountFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markBloodBankNotificationReadThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "bloodBankNotification/markRead",
  async (id, { rejectWithValue }) => {
    const response = await markBloodBankNotificationReadFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markAllBloodBankNotificationsReadThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBankNotification/markAllRead",
  async (_, { rejectWithValue }) => {
    const response = await markAllBloodBankNotificationsReadFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const bloodBankNotificationSlice = createSlice({
  name: "bloodBankNotification",
  initialState,
  reducers: {
    // CHANGED: tab click -> save filter in Redux (same as setHospitalNotificationFilter)
    setBloodBankNotificationFilter: (state, action: PayloadAction<BloodBankNotificationFilter>) => {
      state.filter = action.payload
    },
    // CHANGED: Socket.IO "notification" event -> new item on top + bell +1
    // (docs: setFooEvents(previous => [...previous, value]), here in Redux)
    addLiveNotification: (state, action: PayloadAction<BloodBankNotificationApi>) => {
      state.notifications = [toBloodBankNotification(action.payload), ...state.notifications]
      state.unreadCount = state.unreadCount + 1
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- list ----------
      .addCase(getBloodBankNotificationsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankNotificationsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.notifications = getBloodBankNotificationsFromResponse(action.payload)
      })
      .addCase(getBloodBankNotificationsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load notifications."
      })

      // ---------- bell count ----------
      .addCase(getBloodBankUnreadCountThunk.fulfilled, (state, action) => {
        state.unreadCount = getBloodBankUnreadCountFromResponse(action.payload)
      })

      // ---------- mark one read ---------- (action.meta.arg = the id we sent)
      .addCase(markBloodBankNotificationReadThunk.fulfilled, (state, action) => {
        const item = state.notifications.find((notification) => notification.id === action.meta.arg)
        if (item && item.unread) {
          item.unread = false
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })

      // ---------- mark all read ----------
      .addCase(markAllBloodBankNotificationsReadThunk.fulfilled, (state) => {
        state.notifications.forEach((notification) => {
          notification.unread = false
        })
        state.unreadCount = 0
      })
  },
})

export const { setBloodBankNotificationFilter, addLiveNotification } = bloodBankNotificationSlice.actions // CHANGED: + setBloodBankNotificationFilter

export default bloodBankNotificationSlice.reducer
