import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  getDoctorReviewsFns, // CHANGED
  getPatientDoctorByIdFns,
  getPatientDoctorFilterOptionsFns,
  getPatientDoctorSlotsFns,
  getPatientDoctorsFns,
} from "../../api/api-function/patient.function"
import {
  getDoctorFromResponse,
  getDoctorListFromResponse,
  getDoctorReviewsFromResponse, // CHANGED
  getFilterOptionsFromResponse,
  getPatientTodayIso,
  getSlotPreviewFromResponse,
} from "../../services/helper/patientHelper/patientDoctor.helper"
import {
  emptyPatientDoctorFilterOptions,
  emptyPatientDoctorFilters,
} from "../../constants/patientConstants/patientDoctor.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientDoctorState } from "../../types/interface/patientInterface/PatientDoctor.interface"
import type {
  PatientDoctorFilterPayload,
  PatientDoctorFilters,
  PatientDoctorSlotQuery,
} from "../../types/type/patientType/PatientDoctor.type"

// CHANGED: new file, patient Find Doctors (same pattern as patient.slice)

const initialState: PatientDoctorState = {
  doctors: [],
  total: 0,
  totalPages: 1,
  searchText: "",
  filters: emptyPatientDoctorFilters,
  filterOptions: emptyPatientDoctorFilterOptions,
  isDoctorsLoading: false,
  doctorsError: null,

  selectedDoctor: null,
  isDoctorLoading: false,
  doctorError: null,
  selectedChamberId: "",
  selectedDate: "",
  slotPreview: null,
  isSlotsLoading: false,
  slotsError: null,

  reviews: [], // CHANGED
  isReviewsLoading: false,
  reviewsError: null,
}

// ================= THUNKS =================

export const getPatientDoctorsThunk = createAsyncThunk<ApiResponse, PatientDoctorFilters, { rejectValue: ApiResponse }>(
  "patientDoctor/getDoctors",
  async (filters, { rejectWithValue }) => {
    const response = await getPatientDoctorsFns(filters)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPatientDoctorFilterOptionsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientDoctor/getFilterOptions",
  async (_, { rejectWithValue }) => {
    const response = await getPatientDoctorFilterOptionsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPatientDoctorByIdThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientDoctor/getDoctorById",
  async (doctorId, { rejectWithValue }) => {
    const response = await getPatientDoctorByIdFns(doctorId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPatientDoctorSlotsThunk = createAsyncThunk<ApiResponse, PatientDoctorSlotQuery, { rejectValue: ApiResponse }>(
  "patientDoctor/getSlots",
  async (query, { rejectWithValue }) => {
    const response = await getPatientDoctorSlotsFns(query)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// CHANGED: new thunk
export const getPatientDoctorReviewsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientDoctor/getReviews",
  async (doctorId, { rejectWithValue }) => {
    const response = await getDoctorReviewsFns(doctorId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientDoctorSlice = createSlice({
  name: "patientDoctor",
  initialState,
  reducers: {
    // typing in the search box (API not called yet)
    setPatientDoctorSearchText: (state, action: PayloadAction<string>) => {
      state.searchText = action.payload
    },
    // Search button -> typed text goes into filters, back to page 1
    applyPatientDoctorSearch: (state) => {
      state.filters = { ...state.filters, search: state.searchText.trim(), page: 1 }
    },
    // a dropdown changed -> back to page 1
    setPatientDoctorFilter: (state, action: PayloadAction<PatientDoctorFilterPayload>) => {
      state.filters = { ...state.filters, [action.payload.name]: action.payload.value, page: 1 }
    },
    setPatientDoctorPage: (state, action: PayloadAction<number>) => {
      state.filters = { ...state.filters, page: action.payload }
    },
    resetPatientDoctorFilters: (state) => {
      state.searchText = ""
      state.filters = emptyPatientDoctorFilters
    },

    // details page
    setPatientDoctorChamber: (state, action: PayloadAction<string>) => {
      state.selectedChamberId = action.payload
      state.slotPreview = null
    },
    setPatientDoctorDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload
      state.slotPreview = null
    },
    // leaving the details page
    clearPatientSelectedDoctor: (state) => {
      state.selectedDoctor = null
      state.doctorError = null
      state.selectedChamberId = ""
      state.selectedDate = ""
      state.slotPreview = null
      state.slotsError = null
      state.reviews = [] // CHANGED
      state.reviewsError = null
    },
  },
  extraReducers: (builder) => {
    builder
      // doctor list
      .addCase(getPatientDoctorsThunk.pending, (state) => {
        state.isDoctorsLoading = true
        state.doctorsError = null
      })
      .addCase(getPatientDoctorsThunk.fulfilled, (state, action) => {
        state.isDoctorsLoading = false
        const list = getDoctorListFromResponse(action.payload)
        state.doctors = list.doctors
        state.total = list.total
        state.totalPages = list.totalPages
      })
      .addCase(getPatientDoctorsThunk.rejected, (state, action) => {
        state.isDoctorsLoading = false
        state.doctors = []
        state.doctorsError = action.payload?.message ?? "Could not load doctors."
      })

      // dropdown options (if this fails, dropdowns just stay empty)
      .addCase(getPatientDoctorFilterOptionsThunk.fulfilled, (state, action) => {
        state.filterOptions = getFilterOptionsFromResponse(action.payload)
      })

      // one doctor -> first chamber + today picked, so slots show right away
      .addCase(getPatientDoctorByIdThunk.pending, (state) => {
        state.isDoctorLoading = true
        state.doctorError = null
      })
      .addCase(getPatientDoctorByIdThunk.fulfilled, (state, action) => {
        state.isDoctorLoading = false
        const doctor = getDoctorFromResponse(action.payload)
        state.selectedDoctor = doctor
        state.selectedChamberId = doctor.chambers.length > 0 ? doctor.chambers[0].id : ""
        state.selectedDate = getPatientTodayIso()
      })
      .addCase(getPatientDoctorByIdThunk.rejected, (state, action) => {
        state.isDoctorLoading = false
        state.selectedDoctor = null
        state.doctorError = action.payload?.message ?? "Doctor not found."
      })

      // slots
      .addCase(getPatientDoctorSlotsThunk.pending, (state) => {
        state.isSlotsLoading = true
        state.slotsError = null
      })
      .addCase(getPatientDoctorSlotsThunk.fulfilled, (state, action) => {
        state.isSlotsLoading = false
        state.slotPreview = getSlotPreviewFromResponse(action.payload)
      })
      .addCase(getPatientDoctorSlotsThunk.rejected, (state, action) => {
        state.isSlotsLoading = false
        state.slotPreview = null
        state.slotsError = action.payload?.message ?? "Could not load slots."
      })

      // CHANGED: approved reviews
      .addCase(getPatientDoctorReviewsThunk.pending, (state) => {
        state.isReviewsLoading = true
        state.reviewsError = null
        state.reviews = [] // old doctor's reviews must not show
      })
      .addCase(getPatientDoctorReviewsThunk.fulfilled, (state, action) => {
        state.isReviewsLoading = false
        state.reviews = getDoctorReviewsFromResponse(action.payload)
      })
      .addCase(getPatientDoctorReviewsThunk.rejected, (state, action) => {
        state.isReviewsLoading = false
        state.reviewsError = action.payload?.message ?? "Could not load reviews."
      })
  },
})

export const {
  setPatientDoctorSearchText,
  applyPatientDoctorSearch,
  setPatientDoctorFilter,
  setPatientDoctorPage,
  resetPatientDoctorFilters,
  setPatientDoctorChamber,
  setPatientDoctorDate,
  clearPatientSelectedDoctor,
} = patientDoctorSlice.actions

export default patientDoctorSlice.reducer
