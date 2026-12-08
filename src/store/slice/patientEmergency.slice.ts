import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  getPatientEmergencyByIdFns,
  getPatientEmergencyFilterOptionsFns,
  getPatientEmergencyFns,
} from "../../services/api/api-function/patient.function"
import {
  getEmergencyFilterOptionsFromResponse,
  getEmergencyHospitalFromResponse,
  getEmergencyListFromResponse,
} from "../../services/helper/patientHelper/patientEmergency.helper"
import {
  emptyPatientEmergencyFilterOptions,
  emptyPatientEmergencyFilters,
} from "../../constants/patientConstants/patientEmergency.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientEmergencyState } from "../../types/interface/patientInterface/PatientEmergency.interface"
import type {
  PatientEmergencyFilterPayload,
  PatientEmergencyFilters,
} from "../../types/type/patientType/PatientEmergency.type"

// CHANGED: new file, patient Emergency (same pattern as patientDoctor.slice, read-only)

const initialState: PatientEmergencyState = {
  hospitals: [],
  total: 0,
  searchText: "",
  filters: emptyPatientEmergencyFilters,
  filterOptions: emptyPatientEmergencyFilterOptions,
  isHospitalsLoading: false,
  hospitalsError: null,

  selectedHospital: null,
  isHospitalLoading: false,
  hospitalError: null,
}

// ================= THUNKS =================

export const getPatientEmergencyThunk = createAsyncThunk<ApiResponse, PatientEmergencyFilters, { rejectValue: ApiResponse }>(
  "patientEmergency/getHospitals",
  async (filters, { rejectWithValue }) => {
    const response = await getPatientEmergencyFns(filters)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPatientEmergencyFilterOptionsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientEmergency/getFilterOptions",
  async (_, { rejectWithValue }) => {
    const response = await getPatientEmergencyFilterOptionsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPatientEmergencyByIdThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientEmergency/getHospitalById",
  async (hospitalId, { rejectWithValue }) => {
    const response = await getPatientEmergencyByIdFns(hospitalId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientEmergencySlice = createSlice({
  name: "patientEmergency",
  initialState,
  reducers: {
    // typing in the search box (API not called yet)
    setPatientEmergencySearchText: (state, action: PayloadAction<string>) => {
      state.searchText = action.payload
    },
    // Search button -> typed text goes into filters
    applyPatientEmergencySearch: (state) => {
      state.filters = { ...state.filters, search: state.searchText.trim() }
    },
    // city dropdown changed
    setPatientEmergencyFilter: (state, action: PayloadAction<PatientEmergencyFilterPayload>) => {
      state.filters = { ...state.filters, [action.payload.name]: action.payload.value }
    },
    // "Accepting only" checkbox
    setPatientEmergencyAcceptingOnly: (state, action: PayloadAction<boolean>) => {
      state.filters = { ...state.filters, acceptingOnly: action.payload }
    },
    resetPatientEmergencyFilters: (state) => {
      state.searchText = ""
      state.filters = emptyPatientEmergencyFilters
    },
    // leaving the details page
    clearPatientSelectedEmergency: (state) => {
      state.selectedHospital = null
      state.hospitalError = null
    },
  },
  extraReducers: (builder) => {
    builder
      // hospital list
      .addCase(getPatientEmergencyThunk.pending, (state) => {
        state.isHospitalsLoading = true
        state.hospitalsError = null
      })
      .addCase(getPatientEmergencyThunk.fulfilled, (state, action) => {
        state.isHospitalsLoading = false
        const list = getEmergencyListFromResponse(action.payload)
        state.hospitals = list.hospitals
        state.total = list.total
      })
      .addCase(getPatientEmergencyThunk.rejected, (state, action) => {
        state.isHospitalsLoading = false
        state.hospitals = []
        state.total = 0
        state.hospitalsError = action.payload?.message ?? "Could not load emergency hospitals."
      })

      // city options (if this fails, the dropdown just stays empty)
      .addCase(getPatientEmergencyFilterOptionsThunk.fulfilled, (state, action) => {
        state.filterOptions = getEmergencyFilterOptionsFromResponse(action.payload)
      })

      // one hospital
      .addCase(getPatientEmergencyByIdThunk.pending, (state) => {
        state.isHospitalLoading = true
        state.hospitalError = null
      })
      .addCase(getPatientEmergencyByIdThunk.fulfilled, (state, action) => {
        state.isHospitalLoading = false
        state.selectedHospital = getEmergencyHospitalFromResponse(action.payload)
      })
      .addCase(getPatientEmergencyByIdThunk.rejected, (state, action) => {
        state.isHospitalLoading = false
        state.selectedHospital = null
        state.hospitalError = action.payload?.message ?? "Hospital not found."
      })
  },
})

export const {
  setPatientEmergencySearchText,
  applyPatientEmergencySearch,
  setPatientEmergencyFilter,
  setPatientEmergencyAcceptingOnly,
  resetPatientEmergencyFilters,
  clearPatientSelectedEmergency,
} = patientEmergencySlice.actions

export default patientEmergencySlice.reducer
