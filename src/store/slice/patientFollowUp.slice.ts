import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { getMyFollowUpsFns } from "../../services/api/api-function/patient.function"
import { getFollowUpsFromResponse } from "../../services/helper/patientHelper/patientCare.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientFollowUpState } from "../../types/interface/patientInterface/PatientFollowUp.interface"
import type { PatientFollowUpTab } from "../../types/type/patientType/PatientCare.type"

// CHANGED: new file, patient Follow-ups (same pattern as patientAppointment.slice)

const initialState: PatientFollowUpState = {
  followUps: [],
  isLoading: false,
  error: null,
  tab: "upcoming",
  viewId: "",
}

// ================= THUNKS =================

export const getMyFollowUpsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientFollowUp/getMyFollowUps",
  async (_, { rejectWithValue }) => {
    const response = await getMyFollowUpsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientFollowUpSlice = createSlice({
  name: "patientFollowUp",
  initialState,
  reducers: {
    setFollowUpTab: (state, action: PayloadAction<PatientFollowUpTab>) => {
      state.tab = action.payload
    },
    openFollowUpPrescription: (state, action: PayloadAction<string>) => {
      state.viewId = action.payload
    },
    closeFollowUpPrescription: (state) => {
      state.viewId = ""
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMyFollowUpsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getMyFollowUpsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.followUps = getFollowUpsFromResponse(action.payload)
      })
      .addCase(getMyFollowUpsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load follow-ups."
      })
  },
})

export const { setFollowUpTab, openFollowUpPrescription, closeFollowUpPrescription } = patientFollowUpSlice.actions

export default patientFollowUpSlice.reducer
