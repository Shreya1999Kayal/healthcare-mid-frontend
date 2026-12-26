import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonationRecord, DonorEligibility } from "../../types/type/blood/donorType/DonorRecord.type"
import { getDonorDashboardFns } from "../../api/api-function/donorDashboardapi.function"
export type DonorDashboardData = { summary: { totalDonations: number; patientsHelped: number; lastDonationDate: string | null }; eligibility: DonorEligibility; monthLabels: string[]; monthlyDonations: number[]; recentDonations: DonationRecord[] }
type State = { data: DonorDashboardData | null; isLoading: boolean; error: string }
const initialState: State = { data: null, isLoading: false, error: "" }
export const getDonorDashboardThunk = createAsyncThunk<DonorDashboardData, void, { rejectValue: string }>("donorDashboard/get", async (_, { rejectWithValue }) => {
 const response: ApiResponse = await getDonorDashboardFns()
 if (!response.success) return rejectWithValue(response.message || "Could not load donor dashboard.")
 return response.data as DonorDashboardData
})
const slice = createSlice({ name: "donorDashboard", initialState, reducers: {}, extraReducers: (builder) => {
 builder.addCase(getDonorDashboardThunk.pending, (state) => { state.isLoading = true; state.error = "" }).addCase(getDonorDashboardThunk.fulfilled, (state, action) => { state.isLoading = false; state.data = action.payload }).addCase(getDonorDashboardThunk.rejected, (state, action) => { state.isLoading = false; state.error = action.payload || "Could not load donor dashboard." })
} })
export default slice.reducer
