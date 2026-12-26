import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getBloodSummaryFns, getPublicBanksFns, getPublicDonorsFns } from "../../api/api-function/publicBloodapi.function"
import { ALL_GROUPS } from "../../constants/public/bloods.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PublicBloodState } from "../../types/interface/public/Blood.interface"
import type { BankView, BloodBankItem, BloodSummary } from "../../types/type/public/Blood.type"
import type { Donor } from "../../types/type/public/Donor.type"

// CHANGED: new file - real blood banks, donors and Home counts
const initialState: PublicBloodState = {
  banks: [],
  bankView: "hospital",
  donors: [],
  donorGroup: ALL_GROUPS,
  summary: null,
  isBanksLoading: false,
  isDonorsLoading: false,
  banksError: null,
  donorsError: null,
}

export const getPublicBanksThunk = createAsyncThunk<ApiResponse, BankView, { rejectValue: ApiResponse }>(
  "publicBlood/banks",
  async (view, { rejectWithValue }) => {
    const response = await getPublicBanksFns(view)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPublicDonorsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "publicBlood/donors",
  async (group, { rejectWithValue }) => {
    const response = await getPublicDonorsFns(group === ALL_GROUPS ? "" : group)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getBloodSummaryThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "publicBlood/summary",
  async (_, { rejectWithValue }) => {
    const response = await getBloodSummaryFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const publicBloodSlice = createSlice({
  name: "publicBlood",
  initialState,
  reducers: {
    // empty the list so old cards don't show under the new tab
    setPublicBankView: (state, action: PayloadAction<BankView>) => {
      state.bankView = action.payload
      state.banks = []
    },
    setPublicDonorGroup: (state, action: PayloadAction<string>) => {
      state.donorGroup = action.payload
      state.donors = []
    },
  },
  extraReducers: (builder) => {
    builder
      // blood banks
      .addCase(getPublicBanksThunk.pending, (state) => {
        state.isBanksLoading = true
        state.banksError = null
      })
      .addCase(getPublicBanksThunk.fulfilled, (state, action) => {
        if (action.meta.arg !== state.bankView) return // answer of the other tab
        state.isBanksLoading = false
        state.banks = (action.payload.data as { banks: BloodBankItem[] }).banks
      })
      .addCase(getPublicBanksThunk.rejected, (state, action) => {
        if (action.meta.arg !== state.bankView) return
        state.isBanksLoading = false
        state.banksError = action.payload?.message ?? "Could not load blood banks."
      })

      // donors
      .addCase(getPublicDonorsThunk.pending, (state) => {
        state.isDonorsLoading = true
        state.donorsError = null
      })
      .addCase(getPublicDonorsThunk.fulfilled, (state, action) => {
        if (action.meta.arg !== state.donorGroup) return // answer of another group
        state.isDonorsLoading = false
        state.donors = (action.payload.data as { donors: Donor[] }).donors
      })
      .addCase(getPublicDonorsThunk.rejected, (state, action) => {
        if (action.meta.arg !== state.donorGroup) return
        state.isDonorsLoading = false
        state.donorsError = action.payload?.message ?? "Could not load donors."
      })

      // Home counts
      .addCase(getBloodSummaryThunk.fulfilled, (state, action) => {
        state.summary = (action.payload.data as { summary: BloodSummary }).summary
      })
  },
})

export const { setPublicBankView, setPublicDonorGroup } = publicBloodSlice.actions
export default publicBloodSlice.reducer
