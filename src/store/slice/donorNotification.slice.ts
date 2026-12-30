import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonorNotification } from "../../types/type/blood/donorType/DonorNotification.type"
import type { BloodBankNotificationFilter } from "../../types/type/blood/bloodBankType/BloodBankDashboard.type" // CHANGED
import { getDonorNotificationsFns, getDonorUnreadCountFns, markAllDonorNotificationsReadFns, markDonorNotificationReadFns } from "../../api/api-function/donorNotificationapi.function"

// CHANGED: + filter
type State = {
  notifications: DonorNotification[]
  unreadCount: number
  filter: BloodBankNotificationFilter
  isLoading: boolean
  error: string | null
}
const initialState: State = { notifications: [], unreadCount: 0, filter: "all", isLoading: false, error: null }
const unwrap = (response: ApiResponse) => { if (!response.success) throw new Error(response.message || "Notification request failed."); return response }
export const getDonorNotificationsThunk = createAsyncThunk("donorNotifications/list", async (_, { rejectWithValue }) => { try { return unwrap(await getDonorNotificationsFns()) } catch (e) { return rejectWithValue(e instanceof Error ? e.message : "Could not load notifications.") } })
export const getDonorUnreadCountThunk = createAsyncThunk("donorNotifications/count", async (_, { rejectWithValue }) => { try { return unwrap(await getDonorUnreadCountFns()) } catch (e) { return rejectWithValue(e instanceof Error ? e.message : "Could not load unread count.") } })
export const markDonorNotificationReadThunk = createAsyncThunk("donorNotifications/read", async (id: string, { rejectWithValue }) => { try { return { id, response: unwrap(await markDonorNotificationReadFns(id)) } } catch (e) { return rejectWithValue(e instanceof Error ? e.message : "Could not mark notification read.") } })
export const markAllDonorNotificationsReadThunk = createAsyncThunk("donorNotifications/readAll", async (_, { rejectWithValue }) => { try { return unwrap(await markAllDonorNotificationsReadFns()) } catch (e) { return rejectWithValue(e instanceof Error ? e.message : "Could not mark notifications read.") } })
const slice = createSlice({ name: "donorNotifications", initialState, reducers: {
    // CHANGED: tab click
    setDonorNotificationFilter(state, action: PayloadAction<BloodBankNotificationFilter>) {
      state.filter = action.payload
    },
    addLiveNotification(state, action: PayloadAction<DonorNotification>) { if (state.notifications.some((n) => n.id === action.payload.id)) return; state.notifications.unshift(action.payload); if (!action.payload.isRead) state.unreadCount += 1 } }, extraReducers: (b) => {
 b.addCase(getDonorNotificationsThunk.pending, s => { s.isLoading = s.notifications.length === 0; s.error = null }).addCase(getDonorNotificationsThunk.fulfilled, (s,a) => { s.isLoading = false; const d=a.payload.data as {notifications?: DonorNotification[]}; s.notifications=d?.notifications ?? [] }).addCase(getDonorNotificationsThunk.rejected, (s,a) => { s.isLoading=false; s.error=String(a.payload ?? "Could not load notifications.") })
 .addCase(getDonorUnreadCountThunk.fulfilled, (s,a) => { const d=a.payload.data as {count?: number}; s.unreadCount=d?.count ?? 0 })
 .addCase(markDonorNotificationReadThunk.fulfilled, (s,a) => { const item=s.notifications.find(n=>n.id===a.payload.id); if(item&&!item.isRead){item.isRead=true;s.unreadCount=Math.max(0,s.unreadCount-1)} })
 .addCase(markAllDonorNotificationsReadThunk.fulfilled, s => { s.notifications.forEach(n=>{n.isRead=true});s.unreadCount=0 })
} })
export const { addLiveNotification, setDonorNotificationFilter } = slice.actions // CHANGED
export default slice.reducer
