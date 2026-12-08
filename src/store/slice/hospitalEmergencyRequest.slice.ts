import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  changeHospitalEmergencyRequestStatusFns,
  getHospitalEmergencyRequestsFns,
} from "../../services/api/api-function/hospital.function"
import {
  getHospitalRequestFromResponse,
  getHospitalRequestsFromResponse,
} from "../../services/helper/hospitalHelper/hospitalEmergencyRequest.helper"
import { emptyAcceptDialog } from "../../constants/hospitalConstants/hospitalEmergencyRequest.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalEmergencyRequestState } from "../../types/interface/hospitalInterface/HospitalEmergencyRequest.interface"
import type {
  AcceptDialogFieldPayload,
  HospitalRequestStatusBody,
} from "../../types/type/hospitalType/HospitalEmergencyRequest.type"

// CHANGED: new file, hospital "Incoming patient requests" (no useState)

const initialState: HospitalEmergencyRequestState = {
  requests: [],
  isLoading: false,
  error: null,
  isSaving: false,
  acceptDialog: emptyAcceptDialog,
}

// ================= THUNKS =================

export const getHospitalEmergencyRequestsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalEmergencyRequest/getAll",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalEmergencyRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const changeHospitalEmergencyRequestStatusThunk = createAsyncThunk<ApiResponse, HospitalRequestStatusBody, { rejectValue: ApiResponse }>(
  "hospitalEmergencyRequest/changeStatus",
  async (data, { rejectWithValue }) => {
    const response = await changeHospitalEmergencyRequestStatusFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const hospitalEmergencyRequestSlice = createSlice({
  name: "hospitalEmergencyRequest",
  initialState,
  reducers: {
    openAcceptDialog: (state, action: PayloadAction<string>) => {
      state.acceptDialog = { ...emptyAcceptDialog, open: true, requestId: action.payload }
    },
    setAcceptDialogField: (state, action: PayloadAction<AcceptDialogFieldPayload>) => {
      state.acceptDialog = { ...state.acceptDialog, [action.payload.name]: action.payload.value }
    },
    closeAcceptDialog: (state) => {
      state.acceptDialog = emptyAcceptDialog
    },
  },
  extraReducers: (builder) => {
    builder
      // polled every 15s, so "loading" only the first time
      .addCase(getHospitalEmergencyRequestsThunk.pending, (state) => {
        if (state.requests.length === 0) state.isLoading = true
        state.error = null
      })
      .addCase(getHospitalEmergencyRequestsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.requests = getHospitalRequestsFromResponse(action.payload)
      })
      .addCase(getHospitalEmergencyRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load patient requests."
      })

      .addCase(changeHospitalEmergencyRequestStatusThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(changeHospitalEmergencyRequestStatusThunk.fulfilled, (state, action) => {
        state.isSaving = false
        const request = getHospitalRequestFromResponse(action.payload)
        const isOpen = request.status === "pending" || request.status === "accepted"
        // rejected / completed leave the list, accepted is updated in place
        state.requests = isOpen
          ? state.requests.map((item) => (item.id === request.id ? request : item))
          : state.requests.filter((item) => item.id !== request.id)
        state.acceptDialog = emptyAcceptDialog
      })
      .addCase(changeHospitalEmergencyRequestStatusThunk.rejected, (state) => {
        state.isSaving = false
      })
  },
})

export const { openAcceptDialog, setAcceptDialogField, closeAcceptDialog } = hospitalEmergencyRequestSlice.actions

export default hospitalEmergencyRequestSlice.reducer
