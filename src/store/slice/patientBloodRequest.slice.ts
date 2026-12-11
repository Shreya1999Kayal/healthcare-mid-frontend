import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  cancelBloodRequestFns,
  cancelBloodTargetFns,
  createBloodOrderFns,
  createBloodRequestFns,
  getBloodProvidersFns,
  getMyBloodRequestsFns,
  markBloodReceivedFns,
  reportBloodPaymentFailedFns,
  verifyBloodPaymentFns,
} from "../../services/api/api-function/patient.function"
import {
  getBloodProvidersFromResponse,
  getBloodRequestFromResponse,
  getBloodRequestsFromResponse,
} from "../../services/helper/patientHelper/patientCare.helper"
import {
  PATIENT_ALL,
  emptyBloodFileNames,
  emptyBloodRequestValues,
} from "../../constants/patientConstants/patientCare.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientBloodRequestState } from "../../types/interface/patientInterface/PatientBloodRequest.interface"
import type {
  PatientBloodChosen,
  PatientBloodFileName,
  PatientBloodProviderQuery,
  PatientBloodRequest,
  PatientBloodRequestErrors,
  PatientBloodRequestField,
  PatientBloodTargetCancel,
  PatientBloodTargetType,
} from "../../types/type/patientType/PatientCare.type"
import type { RazorpaySuccessResponse } from "../../types/type/patientType/PatientPayment.type"

// CHANGED: rewritten - 2 steps, many providers, Razorpay ₹30 each (category slice pattern)

const initialState: PatientBloodRequestState = {
  requests: [],
  isLoading: false,
  error: null,
  statusFilter: PATIENT_ALL,
  message: "",

  formOpen: false,
  step: 1,
  form: emptyBloodRequestValues,
  formErrors: {},
  fileNames: emptyBloodFileNames,

  providerTab: "hospital",
  providers: [],
  providersLoading: false,
  providersError: null,
  chosen: [],

  draftId: "",
  payStatus: "idle",
  saveError: null,
}

// form part back to empty (open / close / paid)
const resetForm = (state: PatientBloodRequestState) => {
  state.formOpen = false
  state.step = 1
  state.form = emptyBloodRequestValues
  state.formErrors = {}
  state.fileNames = emptyBloodFileNames
  state.providerTab = "hospital"
  state.providers = []
  state.chosen = []
  state.draftId = ""
  state.payStatus = "idle"
  state.saveError = null
}

// updated request in place of the old one
const replaceRequest = (requests: PatientBloodRequest[], updated: PatientBloodRequest) =>
  requests.map((request) => (request.id === updated.id ? updated : request))

// ================= THUNKS =================

// arg true = 30 s refresh in the background (no "Loading..." text, no error banner)
export const getMyBloodRequestsThunk = createAsyncThunk<ApiResponse, boolean, { rejectValue: ApiResponse }>(
  "patientBloodRequest/getMyRequests",
  async (_background, { rejectWithValue }) => {
    const response = await getMyBloodRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getBloodProvidersThunk = createAsyncThunk<ApiResponse, PatientBloodProviderQuery, { rejectValue: ApiResponse }>(
  "patientBloodRequest/getProviders",
  async (query, { rejectWithValue }) => {
    const response = await getBloodProvidersFns(query)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createBloodRequestThunk = createAsyncThunk<ApiResponse, FormData, { rejectValue: ApiResponse }>(
  "patientBloodRequest/create",
  async (formData, { rejectWithValue }) => {
    const response = await createBloodRequestFns(formData)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createBloodOrderThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientBloodRequest/createOrder",
  async (requestId, { rejectWithValue }) => {
    const response = await createBloodOrderFns(requestId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const verifyBloodPaymentThunk = createAsyncThunk<ApiResponse, RazorpaySuccessResponse, { rejectValue: ApiResponse }>(
  "patientBloodRequest/verify",
  async (values, { rejectWithValue }) => {
    const response = await verifyBloodPaymentFns(values)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const reportBloodPaymentFailedThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientBloodRequest/failed",
  async (orderId, { rejectWithValue }) => {
    const response = await reportBloodPaymentFailedFns(orderId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const cancelBloodRequestThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientBloodRequest/cancel",
  async (id, { rejectWithValue }) => {
    const response = await cancelBloodRequestFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const cancelBloodTargetThunk = createAsyncThunk<ApiResponse, PatientBloodTargetCancel, { rejectValue: ApiResponse }>(
  "patientBloodRequest/cancelTarget",
  async (payload, { rejectWithValue }) => {
    const response = await cancelBloodTargetFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const markBloodReceivedThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientBloodRequest/received",
  async (id, { rejectWithValue }) => {
    const response = await markBloodReceivedFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientBloodRequestSlice = createSlice({
  name: "patientBloodRequest",
  initialState,
  reducers: {
    setBloodStatusFilter: (state, action: PayloadAction<string>) => {
      state.statusFilter = action.payload
    },
    // payload = logged in patient's name (can be changed for a relative)
    openBloodRequestForm: (state, action: PayloadAction<string>) => {
      resetForm(state)
      state.formOpen = true
      state.form = { ...emptyBloodRequestValues, patient: action.payload }
      state.message = ""
    },
    closeBloodRequestForm: (state) => {
      resetForm(state)
    },
    changeBloodRequestField: (state, action: PayloadAction<PatientBloodRequestField>) => {
      state.form[action.payload.name] = action.payload.value
      state.formErrors[action.payload.name] = ""
    },
    // CHANGED: only the file name goes to Redux
    setBloodFileName: (state, action: PayloadAction<PatientBloodFileName>) => {
      state.fileNames[action.payload.key] = action.payload.name
      state.formErrors[action.payload.key] = ""
    },
    setBloodRequestFormErrors: (state, action: PayloadAction<PatientBloodRequestErrors>) => {
      state.formErrors = action.payload
    },

    // ----- steps -----
    goToBloodProviderStep: (state) => {
      state.step = 2
      state.saveError = null
      state.payStatus = "idle"
    },
    // form may change -> saved draft is no longer right
    backToBloodFormStep: (state) => {
      state.step = 1
      state.draftId = ""
      state.saveError = null
      state.payStatus = "idle"
    },

    // ----- providers -----
    setBloodProviderTab: (state, action: PayloadAction<PatientBloodTargetType>) => {
      state.providerTab = action.payload
    },
    // tick / untick (picked list changed -> a new draft is saved on Pay)
    toggleBloodProvider: (state, action: PayloadAction<PatientBloodChosen>) => {
      const item = action.payload
      const exists = state.chosen.some((one) => one.targetType === item.targetType && one.targetId === item.targetId)
      state.chosen = exists
        ? state.chosen.filter((one) => !(one.targetType === item.targetType && one.targetId === item.targetId))
        : [...state.chosen, item]
      state.draftId = ""
      state.saveError = null
      state.payStatus = "idle"
    },

    // Razorpay said failed (window stays open for retry)
    setBloodPayError: (state, action: PayloadAction<string>) => {
      state.payStatus = "failed"
      state.saveError = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // ----- list -----
      .addCase(getMyBloodRequestsThunk.pending, (state, action) => {
        if (!action.meta.arg) state.isLoading = true
        state.error = null
      })
      .addCase(getMyBloodRequestsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.requests = getBloodRequestsFromResponse(action.payload)
      })
      .addCase(getMyBloodRequestsThunk.rejected, (state, action) => {
        state.isLoading = false
        if (!action.meta.arg) state.error = action.payload?.message ?? "Could not load blood requests."
      })

      // ----- providers -----
      .addCase(getBloodProvidersThunk.pending, (state) => {
        state.providersLoading = true
        state.providersError = null
        state.providers = []
      })
      .addCase(getBloodProvidersThunk.fulfilled, (state, action) => {
        state.providersLoading = false
        state.providers = getBloodProvidersFromResponse(action.payload)
      })
      .addCase(getBloodProvidersThunk.rejected, (state, action) => {
        state.providersLoading = false
        state.providersError = action.payload?.message ?? "Could not load the list."
      })

      // ----- save draft (files + providers) -----
      .addCase(createBloodRequestThunk.pending, (state) => {
        state.payStatus = "saving"
        state.saveError = null
      })
      .addCase(createBloodRequestThunk.fulfilled, (state, action) => {
        state.draftId = getBloodRequestFromResponse(action.payload).id // Retry reuses it
      })
      .addCase(createBloodRequestThunk.rejected, (state, action) => {
        state.payStatus = "failed"
        state.saveError = action.payload?.message ?? "Could not save the request."
      })

      // ----- Razorpay order -----
      .addCase(createBloodOrderThunk.pending, (state) => {
        state.payStatus = "saving"
        state.saveError = null
      })
      .addCase(createBloodOrderThunk.fulfilled, (state) => {
        state.payStatus = "paying"
      })
      .addCase(createBloodOrderThunk.rejected, (state, action) => {
        state.payStatus = "failed"
        state.saveError = action.payload?.message ?? "Payment could not start. Please try again."
      })

      // ----- verify -> sent -----
      .addCase(verifyBloodPaymentThunk.pending, (state) => {
        state.payStatus = "verifying"
        state.saveError = null
      })
      .addCase(verifyBloodPaymentThunk.fulfilled, (state, action) => {
        const saved = getBloodRequestFromResponse(action.payload)
        state.requests = [saved, ...state.requests.filter((request) => request.id !== saved.id)] // newest on top
        state.message = action.payload.message
        resetForm(state)
      })
      .addCase(verifyBloodPaymentThunk.rejected, (state, action) => {
        state.payStatus = "failed"
        state.saveError = action.payload?.message ?? "Payment verification failed."
      })

      // ----- window closed -----
      .addCase(reportBloodPaymentFailedThunk.fulfilled, (state) => {
        state.payStatus = "failed"
        if (!state.saveError) state.saveError = "Payment was cancelled. Tap Retry to pay again."
      })
      .addCase(reportBloodPaymentFailedThunk.rejected, (state) => {
        state.payStatus = "failed"
        if (!state.saveError) state.saveError = "Payment was cancelled. Tap Retry to pay again."
      })

      // ----- cancel all / cancel one / received -----
      .addCase(cancelBloodRequestThunk.pending, (state) => {
        state.error = null
        state.message = ""
      })
      .addCase(cancelBloodRequestThunk.fulfilled, (state, action) => {
        state.requests = replaceRequest(state.requests, getBloodRequestFromResponse(action.payload))
        state.message = action.payload.message
      })
      .addCase(cancelBloodRequestThunk.rejected, (state, action) => {
        state.error = action.payload?.message ?? "Could not cancel the request."
      })

      .addCase(cancelBloodTargetThunk.pending, (state) => {
        state.error = null
        state.message = ""
      })
      .addCase(cancelBloodTargetThunk.fulfilled, (state, action) => {
        state.requests = replaceRequest(state.requests, getBloodRequestFromResponse(action.payload))
        state.message = action.payload.message
      })
      .addCase(cancelBloodTargetThunk.rejected, (state, action) => {
        state.error = action.payload?.message ?? "Could not cancel this provider."
      })

      .addCase(markBloodReceivedThunk.pending, (state) => {
        state.error = null
        state.message = ""
      })
      .addCase(markBloodReceivedThunk.fulfilled, (state, action) => {
        state.requests = replaceRequest(state.requests, getBloodRequestFromResponse(action.payload))
        state.message = action.payload.message
      })
      .addCase(markBloodReceivedThunk.rejected, (state, action) => {
        state.error = action.payload?.message ?? "Could not confirm."
      })
  },
})

export const {
  setBloodStatusFilter,
  openBloodRequestForm,
  closeBloodRequestForm,
  changeBloodRequestField,
  setBloodFileName,
  setBloodRequestFormErrors,
  goToBloodProviderStep,
  backToBloodFormStep,
  setBloodProviderTab,
  toggleBloodProvider,
  setBloodPayError,
} = patientBloodRequestSlice.actions

export default patientBloodRequestSlice.reducer
