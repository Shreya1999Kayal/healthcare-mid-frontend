import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  deleteRecordFns,
  getMyRecordsFns,
  updateRecordFns,
  uploadRecordFns,
} from "../../services/api/api-function/patient.function"
import {
  getDeletedRecordId,
  getRecordFromResponse,
  getRecordsFromResponse,
  toRecordValues,
} from "../../services/helper/patientHelper/patientCare.helper"
import { PATIENT_ALL, emptyRecordValues } from "../../constants/patientConstants/patientCare.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientMedicalRecordState } from "../../types/interface/patientInterface/PatientMedicalRecord.interface"
import type {
  PatientRecord,
  PatientRecordErrors,
  PatientRecordField,
  PatientRecordUpdatePayload,
} from "../../types/type/patientType/PatientCare.type"

// CHANGED: new file, patient Medical Records (same pattern as patientFollowUp.slice)

const initialState: PatientMedicalRecordState = {
  records: [],
  isLoading: false,
  error: null,
  typeFilter: PATIENT_ALL,
  fromDate: "",
  formMode: "",
  editId: "",
  form: emptyRecordValues,
  formErrors: {},
  fileName: "",
  isSaving: false,
  saveError: null,
  message: "",
  deleteId: "",
  isDeleting: false,
}

// ================= THUNKS =================

export const getMyRecordsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientMedicalRecord/getMyRecords",
  async (type, { rejectWithValue }) => {
    const response = await getMyRecordsFns(type)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const uploadRecordThunk = createAsyncThunk<ApiResponse, FormData, { rejectValue: ApiResponse }>(
  "patientMedicalRecord/uploadRecord",
  async (formData, { rejectWithValue }) => {
    const response = await uploadRecordFns(formData)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateRecordThunk = createAsyncThunk<ApiResponse, PatientRecordUpdatePayload, { rejectValue: ApiResponse }>(
  "patientMedicalRecord/updateRecord",
  async (payload, { rejectWithValue }) => {
    const response = await updateRecordFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteRecordThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientMedicalRecord/deleteRecord",
  async (id, { rejectWithValue }) => {
    const response = await deleteRecordFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientMedicalRecordSlice = createSlice({
  name: "patientMedicalRecord",
  initialState,
  reducers: {
    setRecordTypeFilter: (state, action: PayloadAction<string>) => {
      state.typeFilter = action.payload
    },
    setRecordFromDate: (state, action: PayloadAction<string>) => {
      state.fromDate = action.payload
    },
    openAddRecordForm: (state) => {
      state.formMode = "add"
      state.editId = ""
      state.form = emptyRecordValues
      state.formErrors = {}
      state.fileName = ""
      state.saveError = null
      state.message = ""
    },
    openEditRecordForm: (state, action: PayloadAction<PatientRecord>) => {
      state.formMode = "edit"
      state.editId = action.payload.id
      state.form = toRecordValues(action.payload)
      state.formErrors = {}
      state.fileName = ""
      state.saveError = null
      state.message = ""
    },
    closeRecordForm: (state) => {
      state.formMode = ""
      state.editId = ""
      state.formErrors = {}
      state.fileName = ""
      state.saveError = null
    },
    changeRecordField: (state, action: PayloadAction<PatientRecordField>) => {
      state.form[action.payload.name] = action.payload.value
      state.formErrors[action.payload.name] = ""
    },
    setRecordFileName: (state, action: PayloadAction<string>) => {
      state.fileName = action.payload
      state.formErrors.file = ""
    },
    setRecordFormErrors: (state, action: PayloadAction<PatientRecordErrors>) => {
      state.formErrors = action.payload
    },
    openDeleteRecordDialog: (state, action: PayloadAction<string>) => {
      state.deleteId = action.payload
      state.message = ""
    },
    closeDeleteRecordDialog: (state) => {
      state.deleteId = ""
    },
    clearRecordMessage: (state) => {
      state.message = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // ----- list -----
      .addCase(getMyRecordsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getMyRecordsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.records = getRecordsFromResponse(action.payload)
      })
      .addCase(getMyRecordsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load medical records."
      })

      // ----- upload -----
      .addCase(uploadRecordThunk.pending, (state) => {
        state.isSaving = true
        state.saveError = null
      })
      .addCase(uploadRecordThunk.fulfilled, (state, action) => {
        state.isSaving = false
        state.records = [getRecordFromResponse(action.payload), ...state.records] // newest on top
        state.formMode = ""
        state.fileName = ""
        state.message = action.payload.message
      })
      .addCase(uploadRecordThunk.rejected, (state, action) => {
        state.isSaving = false
        state.saveError = action.payload?.message ?? "Could not upload the record."
      })

      // ----- update -----
      .addCase(updateRecordThunk.pending, (state) => {
        state.isSaving = true
        state.saveError = null
      })
      .addCase(updateRecordThunk.fulfilled, (state, action) => {
        const updated = getRecordFromResponse(action.payload)
        state.isSaving = false
        state.records = state.records.map((record) => (record.id === updated.id ? updated : record))
        state.formMode = ""
        state.editId = ""
        state.fileName = ""
        state.message = action.payload.message
      })
      .addCase(updateRecordThunk.rejected, (state, action) => {
        state.isSaving = false
        state.saveError = action.payload?.message ?? "Could not update the record."
      })

      // ----- delete -----
      .addCase(deleteRecordThunk.pending, (state) => {
        state.isDeleting = true
        state.error = null
      })
      .addCase(deleteRecordThunk.fulfilled, (state, action) => {
        const id = getDeletedRecordId(action.payload)
        state.isDeleting = false
        state.records = state.records.filter((record) => record.id !== id)
        state.deleteId = ""
        state.message = action.payload.message
      })
      .addCase(deleteRecordThunk.rejected, (state, action) => {
        state.isDeleting = false
        state.deleteId = ""
        state.error = action.payload?.message ?? "Could not delete the record."
      })
  },
})

export const {
  setRecordTypeFilter,
  setRecordFromDate,
  openAddRecordForm,
  openEditRecordForm,
  closeRecordForm,
  changeRecordField,
  setRecordFileName,
  setRecordFormErrors,
  openDeleteRecordDialog,
  closeDeleteRecordDialog,
  clearRecordMessage,
} = patientMedicalRecordSlice.actions

export default patientMedicalRecordSlice.reducer
