import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  cancelCampEventFns,
  createCampEventFns,
  getCampEventsFns,
  updateCampEventFns,
} from "../../api/api-function/campEventapi.function"
import { campToFormValues } from "../../services/helper/blood/campHelper/campEvent.helper"
import { emptyCampEventForm } from "../../constants/blood/campConstants/campEvent.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampEventState } from "../../types/interface/blood/campInterface/CampEvent.interface"
import type {
  CampEvent,
  CampEventCounts,
  CampEventFormErrors,
  CampEventFormValues,
  CampEventPayload,
  CampEventView,
} from "../../types/type/blood/campType/CampEvent.type"

// CHANGED: real Donation camps (category slice pattern, same as campProfile.slice)
const initialState: CampEventState = {
  camps: [],
  counts: { upcoming: 0, today: 0, past: 0 },
  today: "",
  view: "upcoming",
  formOpen: false,
  editingId: null,
  form: emptyCampEventForm,
  formErrors: {},
  cancelTarget: null,
  cancelReason: "",
  modalError: "",
  isLoading: false,
  isError: null,
}

const getCampFromResponse = (response: ApiResponse) => (response.data as { camp: CampEvent }).camp

export const getCampEventsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "campEvent/getCamps",
  async (_, { rejectWithValue }) => {
    const response = await getCampEventsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createCampEventThunk = createAsyncThunk<ApiResponse, CampEventPayload, { rejectValue: ApiResponse }>(
  "campEvent/createCamp",
  async (data, { rejectWithValue }) => {
    const response = await createCampEventFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateCampEventThunk = createAsyncThunk<ApiResponse, { id: string; data: CampEventPayload }, { rejectValue: ApiResponse }>(
  "campEvent/updateCamp",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await updateCampEventFns(id, data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const cancelCampEventThunk = createAsyncThunk<ApiResponse, { id: string; reason: string }, { rejectValue: ApiResponse }>(
  "campEvent/cancelCamp",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await cancelCampEventFns(id, reason)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const campEventSlice = createSlice({
  name: "campEvent",
  initialState,
  reducers: {
    setCampEventView: (state, action: PayloadAction<CampEventView>) => {
      state.view = action.payload
    },
    // New camp -> empty form, partner from the camp Profile already picked
    openNewCampEvent: (state, action: PayloadAction<string>) => {
      state.form = { ...emptyCampEventForm, partnerBankId: action.payload }
      state.formErrors = {}
      state.editingId = null
      state.formOpen = true
    },
    openEditCampEvent: (state, action: PayloadAction<CampEvent>) => {
      state.form = campToFormValues(action.payload)
      state.formErrors = {}
      state.editingId = action.payload.id
      state.formOpen = true
    },
    closeCampEventForm: (state) => {
      state.formOpen = false
      state.editingId = null
      state.formErrors = {}
    },
    // one field typed -> save it and clear its error
    setCampEventField: (state, action: PayloadAction<{ name: keyof CampEventFormValues; value: string }>) => {
      state.form[action.payload.name] = action.payload.value
      state.formErrors[action.payload.name] = undefined
    },
    setCampEventErrors: (state, action: PayloadAction<CampEventFormErrors>) => {
      state.formErrors = action.payload
    },
    openCancelCampEvent: (state, action: PayloadAction<CampEvent>) => {
      state.cancelTarget = action.payload
      state.cancelReason = ""
      state.modalError = ""
    },
    setCampCancelReason: (state, action: PayloadAction<string>) => {
      state.cancelReason = action.payload
      state.modalError = ""
    },
    setCampModalError: (state, action: PayloadAction<string>) => {
      state.modalError = action.payload
    },
    closeCampModals: (state) => {
      state.cancelTarget = null
      state.modalError = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // get all
      .addCase(getCampEventsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getCampEventsThunk.fulfilled, (state, action) => {
        const data = action.payload.data as { camps: CampEvent[]; counts: CampEventCounts; today: string }
        state.isLoading = false
        state.camps = data.camps
        state.counts = data.counts
        state.today = data.today
      })
      .addCase(getCampEventsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load camps."
      })

      // create -> close form and open the tab the camp is in
      .addCase(createCampEventThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(createCampEventThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.view = getCampFromResponse(action.payload).view
        state.formOpen = false
        state.editingId = null
      })
      .addCase(createCampEventThunk.rejected, (state) => {
        state.isLoading = false // form stays open so the user can fix it
      })

      // update
      .addCase(updateCampEventThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateCampEventThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.view = getCampFromResponse(action.payload).view
        state.formOpen = false
        state.editingId = null
      })
      .addCase(updateCampEventThunk.rejected, (state) => {
        state.isLoading = false
      })

      // cancel
      .addCase(cancelCampEventThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(cancelCampEventThunk.fulfilled, (state) => {
        state.isLoading = false
        state.cancelTarget = null
      })
      .addCase(cancelCampEventThunk.rejected, (state, action) => {
        state.isLoading = false
        state.modalError = action.payload?.message ?? "Could not cancel the camp."
      })
  },
})

export const {
  setCampEventView,
  openNewCampEvent,
  openEditCampEvent,
  closeCampEventForm,
  setCampEventField,
  setCampEventErrors,
  openCancelCampEvent,
  setCampCancelReason,
  setCampModalError,
  closeCampModals,
} = campEventSlice.actions
export default campEventSlice.reducer
