import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonationRecord } from "../../types/type/blood/donorType/DonorRecord.type"
import { getDonorDonationRecordsFns } from "../../api/api-function/donorDonationRecordapi.function"

type DonorDonationRecordState = {
  records: DonationRecord[]
  lastDonationDate: string | null
  isLoading: boolean
  error: string
}

const initialState: DonorDonationRecordState = {
  records: [],
  lastDonationDate: null,
  isLoading: false,
  error: "",
}

export const getDonorDonationRecordsThunk = createAsyncThunk<
  { records: DonationRecord[]; lastDonationDate: string | null },
  void,
  { rejectValue: string }
>("donorDonationRecords/getMine", async (_, { rejectWithValue }) => {
  const response: ApiResponse = await getDonorDonationRecordsFns()
  if (!response.success) return rejectWithValue(response.message)

  const data = response.data as {
    records?: DonationRecord[]
    lastDonationDate?: string
  } | undefined

  return {
    records: data?.records ?? [],
    lastDonationDate: data?.lastDonationDate || null,
  }
})

const donorDonationRecordSlice = createSlice({
  name: "donorDonationRecords",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getDonorDonationRecordsThunk.pending, (state) => {
        state.isLoading = true
        state.error = ""
      })
      .addCase(getDonorDonationRecordsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.records = action.payload.records
        state.lastDonationDate = action.payload.lastDonationDate
      })
      .addCase(getDonorDonationRecordsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? "Could not load donation records."
      })
  },
})

export default donorDonationRecordSlice.reducer
