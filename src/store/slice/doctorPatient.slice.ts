import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import { getDoctorPatientDetailsFns, getDoctorPatientsFns } from "../../services/api/api-function/doctor.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorPatientState } from "../../types/interface/doctorInterface/DoctorPatients.interface"
import type { DoctorPatientDetail, DoctorPatientRow } from "../../types/type/doctorType/DoctorPatients.type"

// CHANGED: new file, doctor Patients
const initialState: DoctorPatientState = {
  patients: [],
  isLoading: false,
  error: null,
  details: null,
  detailsLoading: false,
  detailsError: null,
}

// ================= THUNKS =================
export const getDoctorPatientsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorPatient/list",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorPatientsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getDoctorPatientDetailsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctorPatient/details",
  async (patientId, { rejectWithValue }) => {
    const response = await getDoctorPatientDetailsFns(patientId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const doctorPatientSlice = createSlice({
  name: "doctorPatient",
  initialState,
  reducers: {
    clearPatientDetails: (state) => {
      state.details = null
      state.detailsError = null
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getDoctorPatientsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getDoctorPatientsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.patients = (action.payload.data as { patients: DoctorPatientRow[] }).patients
      })
      .addCase(getDoctorPatientsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load the patients."
      })
      // details
      .addCase(getDoctorPatientDetailsThunk.pending, (state) => {
        state.detailsLoading = true
        state.detailsError = null
        state.details = null
      })
      .addCase(getDoctorPatientDetailsThunk.fulfilled, (state, action) => {
        state.detailsLoading = false
        state.details = action.payload.data as DoctorPatientDetail
      })
      .addCase(getDoctorPatientDetailsThunk.rejected, (state, action) => {
        state.detailsLoading = false
        state.detailsError = action.payload?.message ?? "Could not load this patient."
      })
  },
})

export const { clearPatientDetails } = doctorPatientSlice.actions

export default doctorPatientSlice.reducer