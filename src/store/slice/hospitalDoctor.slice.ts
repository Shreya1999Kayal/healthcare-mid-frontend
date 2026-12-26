import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  addHospitalDoctorFns,
  getHospitalDoctorRequestsFns, // CHANGED
  getHospitalDoctorsFns,
  getVerifiedDoctorsFns,
  removeHospitalDoctorFns,
} from "../../api/api-function/hospitalDoctorapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalDoctorState } from "../../types/interface/hospitalInterface/HospitalDoctor.interface"
import type { HospitalDoctor, HospitalDoctorRequest } from "../../types/type/hospitalType/HospitalDoctor.type" // CHANGED

// CHANGED: new file, category slice pattern (same as adminDoctor.slice)
const initialState: HospitalDoctorState = {
  isLoading: false,
  isError: null,
  hospitalDoctors: [], // empty at first, filled only from the API
  doctorRequests: [], // CHANGED: pending + rejected requests
  verifiedDoctors: [],
  isPickerOpen: false,
  isPickerLoading: false,
  search: "",
  pickerSearch: "",
  message: "",
  busyId: "",
}

// ================= THUNKS =================
export const getHospitalDoctorsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalDoctor/list",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalDoctorsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getVerifiedDoctorsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalDoctor/verified",
  async (_, { rejectWithValue }) => {
    const response = await getVerifiedDoctorsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const addHospitalDoctorThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospitalDoctor/add",
  async (doctorId, { rejectWithValue }) => {
    const response = await addHospitalDoctorFns(doctorId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const removeHospitalDoctorThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospitalDoctor/remove",
  async (doctorId, { rejectWithValue }) => {
    const response = await removeHospitalDoctorFns(doctorId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// CHANGED: new thunk
export const getHospitalDoctorRequestsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalDoctor/requests",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalDoctorRequestsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const hospitalDoctorSlice = createSlice({
  name: "hospitalDoctor",
  initialState,
  reducers: {
    setDoctorSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload
    },
    setPickerSearch: (state, action: PayloadAction<string>) => {
      state.pickerSearch = action.payload
    },
    openPicker: (state) => {
      state.isPickerOpen = true
      state.pickerSearch = ""
      state.message = ""
    },
    closePicker: (state) => {
      state.isPickerOpen = false
      state.verifiedDoctors = []
    },
  },
  extraReducers: (builder) => {
    builder
      // my doctors
      .addCase(getHospitalDoctorsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalDoctorsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.hospitalDoctors = (action.payload.data as { doctors: HospitalDoctor[] }).doctors
      })
      .addCase(getHospitalDoctorsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the doctors."
      })

      // CHANGED: requests
      .addCase(getHospitalDoctorRequestsThunk.fulfilled, (state, action) => {
        state.doctorRequests = (action.payload.data as { requests: HospitalDoctorRequest[] }).requests
      })

      // verified doctors for "Add doctor"
      .addCase(getVerifiedDoctorsThunk.pending, (state) => {
        state.isPickerLoading = true
      })
      .addCase(getVerifiedDoctorsThunk.fulfilled, (state, action) => {
        state.isPickerLoading = false
        state.verifiedDoctors = (action.payload.data as { doctors: HospitalDoctor[] }).doctors
      })
      .addCase(getVerifiedDoctorsThunk.rejected, (state) => {
        state.isPickerLoading = false
      })

      // add -> push to my list, take out of the picker list
      .addCase(addHospitalDoctorThunk.pending, (state, action) => {
        state.busyId = action.meta.arg
      })
      // CHANGED: add = request sent -> goes to Requests (not My doctors until admin approves)
      .addCase(addHospitalDoctorThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { request: HospitalDoctorRequest }).request
        state.doctorRequests = [saved, ...state.doctorRequests.filter((item) => item.id !== saved.id)] // resend replaces the old row
        state.verifiedDoctors = state.verifiedDoctors.filter((doctor) => doctor.id !== saved.id)
        state.message = action.payload.message
        state.busyId = ""
      })
      .addCase(addHospitalDoctorThunk.rejected, (state) => {
        state.busyId = ""
      })

      // remove -> take out of my list
      .addCase(removeHospitalDoctorThunk.pending, (state, action) => {
        state.busyId = action.meta.arg
      })
      // CHANGED: remove / cancel -> take out of both lists
      .addCase(removeHospitalDoctorThunk.fulfilled, (state, action) => {
        state.hospitalDoctors = state.hospitalDoctors.filter((doctor) => doctor.id !== action.meta.arg)
        state.doctorRequests = state.doctorRequests.filter((item) => item.id !== action.meta.arg)
        state.message = action.payload.message
        state.busyId = ""
      })
      .addCase(removeHospitalDoctorThunk.rejected, (state) => {
        state.busyId = ""
      })
  },
})

export const { setDoctorSearch, setPickerSearch, openPicker, closePicker } = hospitalDoctorSlice.actions

export default hospitalDoctorSlice.reducer
