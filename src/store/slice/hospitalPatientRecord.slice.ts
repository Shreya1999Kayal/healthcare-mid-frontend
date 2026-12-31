import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { getPatientRecordsFns } from "../../api/api-function/hospitalPatientRecordapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalPatientRecordState } from "../../types/interface/hospitalInterface/HospitalPatientRecord.interface"
import type {
  PatientRecord,
  PatientRecordPagination,
  PatientRecordParams,
  PatientRecordStats,
} from "../../types/type/hospitalType/HospitalPatientRecord.type"

// CHANGED: new file, same pattern as hospitalAppointment.slice
const initialState: HospitalPatientRecordState = {
  isLoading: false,
  isError: null,
  records: [],
  stats: { total: 0, admitted: 0, discharged: 0, completed: 0 },
  search: "",
  status: "",
  pagination: { totalItems: 0, totalPages: 0, page: 1, limit: 10 },
}

// ================= THUNK =================
export const getPatientRecordsThunk = createAsyncThunk<ApiResponse, PatientRecordParams, { rejectValue: ApiResponse }>(
  "hospitalPatientRecord/list",
  async (params, { rejectWithValue }) => {
    const response = await getPatientRecordsFns(params)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const hospitalPatientRecordSlice = createSlice({
  name: "hospitalPatientRecord",
  initialState,
  reducers: {
    // search / filter: back to page 1
    setRecordSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload
      state.pagination.page = 1
    },
    setRecordStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload
      state.pagination.page = 1
    },
    setRecordPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getPatientRecordsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getPatientRecordsThunk.fulfilled, (state, action) => {
        const data = action.payload.data as {
          records: PatientRecord[]
          stats: PatientRecordStats
          pagination: PatientRecordPagination
        }
        state.isLoading = false
        state.records = data.records
        state.stats = data.stats
        state.pagination = data.pagination
      })
      .addCase(getPatientRecordsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the patient records."
      })
  },
})

export const { setRecordSearch, setRecordStatus, setRecordPage } = hospitalPatientRecordSlice.actions

export default hospitalPatientRecordSlice.reducer
