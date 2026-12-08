import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  cancelEmergencyRequestFns,
  createEmergencyRequestFns,
  getMyEmergencyRequestsFns,
  updateEmergencyRequestLocationFns,
} from "../../services/api/api-function/patient.function"
import {
  getLocationFromResponse,
  getRequestFromResponse,
  getRequestsFromResponse,
  isOpenRequest,
} from "../../services/helper/patientHelper/patientEmergencyRequest.helper"
import { emptyEmergencyDialog } from "../../constants/patientConstants/patientEmergencyRequest.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientEmergencyRequestState } from "../../types/interface/patientInterface/PatientEmergencyRequest.interface"
import type { LatLng } from "../../types/type/map.type"
import type {
  CreateEmergencyRequestBody,
  EmergencyDialogFieldPayload,
  EmergencyRequestLocationBody,
  OpenEmergencyDialogPayload,
} from "../../types/type/patientType/PatientEmergencyRequest.type"

// CHANGED: new file, patient Request ambulance / I'm coming / Book bed + tracking (no useState)

const initialState: PatientEmergencyRequestState = {
  requests: [],
  isLoading: false,
  error: null,
  isSending: false,
  patientLocation: null,
  locationError: "",
  liveShareRequestId: "",
  dialog: emptyEmergencyDialog,
}

// ================= THUNKS =================

export const getMyEmergencyRequestsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientEmergencyRequest/getMine",
  async (_, { rejectWithValue }) => {
    const response = await getMyEmergencyRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createEmergencyRequestThunk = createAsyncThunk<ApiResponse, CreateEmergencyRequestBody, { rejectValue: ApiResponse }>(
  "patientEmergencyRequest/create",
  async (data, { rejectWithValue }) => {
    const response = await createEmergencyRequestFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const cancelEmergencyRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientEmergencyRequest/cancel",
  async (id, { rejectWithValue }) => {
    const response = await cancelEmergencyRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateEmergencyRequestLocationThunk = createAsyncThunk<ApiResponse, EmergencyRequestLocationBody, { rejectValue: ApiResponse }>(
  "patientEmergencyRequest/updateLocation",
  async (data, { rejectWithValue }) => {
    const response = await updateEmergencyRequestLocationFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientEmergencyRequestSlice = createSlice({
  name: "patientEmergencyRequest",
  initialState,
  reducers: {
    setPatientLocation: (state, action: PayloadAction<LatLng>) => {
      state.patientLocation = action.payload
      state.locationError = ""
    },
    setPatientLocationError: (state, action: PayloadAction<string>) => {
      state.locationError = action.payload
    },
    // card button -> dialog opens with the first branch / bed type picked
    openEmergencyDialog: (state, action: PayloadAction<OpenEmergencyDialogPayload>) => {
      state.dialog = {
        ...emptyEmergencyDialog,
        ...action.payload,
        open: true,
        branchId: action.payload.branchOptions[0]?.id ?? "",
        bedCategory: action.payload.bedOptions[0]?.category ?? "",
      }
    },
    setEmergencyDialogField: (state, action: PayloadAction<EmergencyDialogFieldPayload>) => {
      state.dialog = { ...state.dialog, [action.payload.name]: action.payload.value }
    },
    closeEmergencyDialog: (state) => {
      state.dialog = emptyEmergencyDialog
    },
    startLiveShare: (state, action: PayloadAction<string>) => {
      state.liveShareRequestId = action.payload
    },
    stopLiveShare: (state) => {
      state.liveShareRequestId = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // my requests (polled every 15s, so "loading" only the first time)
      .addCase(getMyEmergencyRequestsThunk.pending, (state) => {
        if (state.requests.length === 0) state.isLoading = true
        state.error = null
      })
      .addCase(getMyEmergencyRequestsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.requests = getRequestsFromResponse(action.payload)
        // request closed by the hospital -> stop sharing live location
        const shared = state.requests.find((item) => item.id === state.liveShareRequestId)
        if (state.liveShareRequestId && (!shared || !isOpenRequest(shared))) state.liveShareRequestId = ""
      })
      .addCase(getMyEmergencyRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load your requests."
      })

      // send
      .addCase(createEmergencyRequestThunk.pending, (state) => {
        state.isSending = true
      })
      .addCase(createEmergencyRequestThunk.fulfilled, (state, action) => {
        state.isSending = false
        state.requests = [getRequestFromResponse(action.payload), ...state.requests]
        state.dialog = emptyEmergencyDialog
      })
      .addCase(createEmergencyRequestThunk.rejected, (state) => {
        state.isSending = false // dialog stays open, the page shows the toast
      })

      // cancel
      .addCase(cancelEmergencyRequestThunk.fulfilled, (state, action) => {
        const request = getRequestFromResponse(action.payload)
        state.requests = state.requests.map((item) => (item.id === request.id ? request : item))
        if (state.liveShareRequestId === request.id) state.liveShareRequestId = ""
      })

      // live location saved
      .addCase(updateEmergencyRequestLocationThunk.fulfilled, (state, action) => {
        const point = getLocationFromResponse(action.payload)
        state.requests = state.requests.map((item) =>
          item.id === point.id ? { ...item, lat: point.lat, lng: point.lng, locationUpdatedAt: point.locationUpdatedAt } : item,
        )
      })
      .addCase(updateEmergencyRequestLocationThunk.rejected, (state) => {
        state.liveShareRequestId = "" // request closed -> stop
      })
  },
})

export const {
  setPatientLocation,
  setPatientLocationError,
  openEmergencyDialog,
  setEmergencyDialogField,
  closeEmergencyDialog,
  startLiveShare,
  stopLiveShare,
} = patientEmergencyRequestSlice.actions

export default patientEmergencyRequestSlice.reducer
