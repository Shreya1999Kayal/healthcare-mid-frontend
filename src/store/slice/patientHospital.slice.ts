import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  getPatientHospitalByIdFns,
  getPatientHospitalFilterOptionsFns,
  getPatientHospitalsFns,
} from "../../services/api/api-function/patient.function"
import {
  getHospitalFilterOptionsFromResponse,
  getHospitalFromResponse,
  getHospitalListFromResponse,
} from "../../services/helper/patientHelper/patientHospital.helper"
import {
  emptyPatientHospitalFilterOptions,
  emptyPatientHospitalFilters,
} from "../../constants/patientConstants/patientHospital.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientHospitalState } from "../../types/interface/patientInterface/PatientHospital.interface"
import type {
  PatientHospitalFilterPayload,
  PatientHospitalFilters,
  PatientHospitalTab,
} from "../../types/type/patientType/PatientHospital.type"

// CHANGED: new file, patient Find Hospitals (same pattern as patientDoctor.slice)

const initialState: PatientHospitalState = {
  hospitals: [],
  total: 0,
  totalPages: 1,
  searchText: "",
  filters: emptyPatientHospitalFilters,
  filterOptions: emptyPatientHospitalFilterOptions,
  isHospitalsLoading: false,
  hospitalsError: null,

  selectedHospital: null,
  isHospitalLoading: false,
  hospitalError: null,
  activeTab: "overview",
}

// ================= THUNKS =================

export const getPatientHospitalsThunk = createAsyncThunk<ApiResponse, PatientHospitalFilters, { rejectValue: ApiResponse }>(
  "patientHospital/getHospitals",
  async (filters, { rejectWithValue }) => {
    const response = await getPatientHospitalsFns(filters)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPatientHospitalFilterOptionsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientHospital/getFilterOptions",
  async (_, { rejectWithValue }) => {
    const response = await getPatientHospitalFilterOptionsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPatientHospitalByIdThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientHospital/getHospitalById",
  async (hospitalId, { rejectWithValue }) => {
    const response = await getPatientHospitalByIdFns(hospitalId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientHospitalSlice = createSlice({
  name: "patientHospital",
  initialState,
  reducers: {
    setPatientHospitalSearchText: (state, action: PayloadAction<string>) => {
      state.searchText = action.payload
    },
    applyPatientHospitalSearch: (state) => {
      state.filters = { ...state.filters, search: state.searchText.trim(), page: 1 }
    },
    setPatientHospitalFilter: (state, action: PayloadAction<PatientHospitalFilterPayload>) => {
      state.filters = { ...state.filters, [action.payload.name]: action.payload.value, page: 1 }
    },
    setPatientHospitalPage: (state, action: PayloadAction<number>) => {
      state.filters = { ...state.filters, page: action.payload }
    },
    resetPatientHospitalFilters: (state) => {
      state.searchText = ""
      state.filters = emptyPatientHospitalFilters
    },

    // details page
    setPatientHospitalTab: (state, action: PayloadAction<PatientHospitalTab>) => {
      state.activeTab = action.payload
    },
    clearPatientSelectedHospital: (state) => {
      state.selectedHospital = null
      state.hospitalError = null
      state.activeTab = "overview"
    },
  },
  extraReducers: (builder) => {
    builder
      // hospital list
      .addCase(getPatientHospitalsThunk.pending, (state) => {
        state.isHospitalsLoading = true
        state.hospitalsError = null
      })
      .addCase(getPatientHospitalsThunk.fulfilled, (state, action) => {
        state.isHospitalsLoading = false
        const list = getHospitalListFromResponse(action.payload)
        state.hospitals = list.hospitals
        state.total = list.total
        state.totalPages = list.totalPages
      })
      .addCase(getPatientHospitalsThunk.rejected, (state, action) => {
        state.isHospitalsLoading = false
        state.hospitals = []
        state.hospitalsError = action.payload?.message ?? "Could not load hospitals."
      })

      // dropdown options (if this fails, dropdowns just stay empty)
      .addCase(getPatientHospitalFilterOptionsThunk.fulfilled, (state, action) => {
        state.filterOptions = getHospitalFilterOptionsFromResponse(action.payload)
      })

      // one hospital
      .addCase(getPatientHospitalByIdThunk.pending, (state) => {
        state.isHospitalLoading = true
        state.hospitalError = null
      })
      .addCase(getPatientHospitalByIdThunk.fulfilled, (state, action) => {
        state.isHospitalLoading = false
        state.selectedHospital = getHospitalFromResponse(action.payload)
        state.activeTab = "overview"
      })
      .addCase(getPatientHospitalByIdThunk.rejected, (state, action) => {
        state.isHospitalLoading = false
        state.selectedHospital = null
        state.hospitalError = action.payload?.message ?? "Hospital not found."
      })
  },
})

export const {
  setPatientHospitalSearchText,
  applyPatientHospitalSearch,
  setPatientHospitalFilter,
  setPatientHospitalPage,
  resetPatientHospitalFilters,
  setPatientHospitalTab,
  clearPatientSelectedHospital,
} = patientHospitalSlice.actions

export default patientHospitalSlice.reducer
