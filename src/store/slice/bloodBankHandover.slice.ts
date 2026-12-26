import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  acceptBloodBankHandoverFns,
  getBloodBankHandoversFns,
  rejectBloodBankHandoverFns,
} from "../../api/api-function/campCollectionapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodBankHandoverState } from "../../types/interface/blood/campInterface/CampCollection.interface"
import type { CampCollection } from "../../types/type/blood/campType/CampCollection.type"

// CHANGED: blood bank Camp handovers (category slice pattern)
const initialState: BloodBankHandoverState = {
  handovers: [],
  rejectTarget: null,
  rejectReason: "",
  rejectError: "",
  busyId: null,
  isLoading: false,
  isError: null,
}

export const getBloodBankHandoversThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBankHandover/getHandovers",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankHandoversFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const acceptBloodBankHandoverThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "bloodBankHandover/accept",
  async (id, { rejectWithValue }) => {
    const response = await acceptBloodBankHandoverFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const rejectBloodBankHandoverThunk = createAsyncThunk<ApiResponse, { id: string; reason: string }, { rejectValue: ApiResponse }>(
  "bloodBankHandover/reject",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await rejectBloodBankHandoverFns(id, reason)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const bloodBankHandoverSlice = createSlice({
  name: "bloodBankHandover",
  initialState,
  reducers: {
    openHandoverReject: (state, action: PayloadAction<CampCollection>) => {
      state.rejectTarget = action.payload
      state.rejectReason = ""
      state.rejectError = ""
    },
    setHandoverRejectReason: (state, action: PayloadAction<string>) => {
      state.rejectReason = action.payload
      state.rejectError = ""
    },
    setHandoverRejectError: (state, action: PayloadAction<string>) => {
      state.rejectError = action.payload
    },
    closeHandoverReject: (state) => {
      state.rejectTarget = null
      state.rejectError = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // get all
      .addCase(getBloodBankHandoversThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankHandoversThunk.fulfilled, (state, action) => {
        const data = action.payload.data as { handovers: CampCollection[] }
        state.isLoading = false
        state.handovers = data.handovers
      })
      .addCase(getBloodBankHandoversThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load camp handovers."
      })

      // accept -> remove from the waiting list
      .addCase(acceptBloodBankHandoverThunk.pending, (state, action) => {
        state.busyId = action.meta.arg
      })
      .addCase(acceptBloodBankHandoverThunk.fulfilled, (state, action) => {
        state.busyId = null
        state.handovers = state.handovers.filter((item) => item.id !== action.meta.arg)
      })
      .addCase(acceptBloodBankHandoverThunk.rejected, (state) => {
        state.busyId = null
      })

      // reject -> remove from the waiting list
      .addCase(rejectBloodBankHandoverThunk.pending, (state, action) => {
        state.busyId = action.meta.arg.id
      })
      .addCase(rejectBloodBankHandoverThunk.fulfilled, (state, action) => {
        state.busyId = null
        state.rejectTarget = null
        state.handovers = state.handovers.filter((item) => item.id !== action.meta.arg.id)
      })
      .addCase(rejectBloodBankHandoverThunk.rejected, (state, action) => {
        state.busyId = null
        state.rejectError = action.payload?.message ?? "Could not reject the handover."
      })
  },
})

export const { openHandoverReject, setHandoverRejectReason, setHandoverRejectError, closeHandoverReject } =
  bloodBankHandoverSlice.actions
export default bloodBankHandoverSlice.reducer
