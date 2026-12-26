import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  createDoctorPrescriptionFns,
  getDoctorPrescriptionsFns,
  getPendingPrescriptionVisitsFns,
  updateDoctorPrescriptionFns, // CHANGED
} from "../../api/api-function/doctor.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorPrescriptionState } from "../../types/interface/doctorInterface/DoctorPrescriptions.interface"
import type {
  DoctorPrescription,
  PendingVisit,
  PrescriptionFormValues,
  PrescriptionUpdateRequest, // CHANGED
} from "../../types/type/doctorType/DoctorPrescriptions.type"

// CHANGED: new file, doctor Prescriptions
const initialState: DoctorPrescriptionState = {
  prescriptions: [],
  pendingVisits: [],
  isLoading: false,
  isSaving: false,
  error: null,
  query: "",
  viewId: null,
  showForm: false,
  editingId: null, // CHANGED
}

// ================= THUNKS =================
export const getDoctorPrescriptionsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorPrescription/list",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorPrescriptionsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getPendingVisitsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctorPrescription/pending",
  async (_, { rejectWithValue }) => {
    const response = await getPendingPrescriptionVisitsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createDoctorPrescriptionThunk = createAsyncThunk<
  ApiResponse,
  PrescriptionFormValues,
  { rejectValue: ApiResponse }
>("doctorPrescription/create", async (data, { rejectWithValue }) => {
  const response = await createDoctorPrescriptionFns(data)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// CHANGED: edit prescription
export const updateDoctorPrescriptionThunk = createAsyncThunk<
  ApiResponse,
  { id: string; data: PrescriptionUpdateRequest },
  { rejectValue: ApiResponse }
>("doctorPrescription/update", async ({ id, data }, { rejectWithValue }) => {
  const response = await updateDoctorPrescriptionFns(id, data)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= SLICE =================
const doctorPrescriptionSlice = createSlice({
  name: "doctorPrescription",
  initialState,
  reducers: {
    setPrescriptionQuery: (state, action) => {
      state.query = action.payload
    },
    setPrescriptionViewId: (state, action) => {
      state.viewId = action.payload
    },
    openPrescriptionForm: (state) => {
      state.showForm = true
      state.editingId = null // CHANGED: new prescription, not edit
    },
    // CHANGED: Edit button
    startPrescriptionEdit: (state, action) => {
      state.showForm = true
      state.editingId = action.payload
    },
    closePrescriptionForm: (state) => {
      state.showForm = false
      state.editingId = null // CHANGED
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getDoctorPrescriptionsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getDoctorPrescriptionsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.prescriptions = (action.payload.data as { prescriptions: DoctorPrescription[] }).prescriptions
      })
      .addCase(getDoctorPrescriptionsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load prescriptions."
      })
      // visits without prescription
      .addCase(getPendingVisitsThunk.fulfilled, (state, action) => {
        state.pendingVisits = (action.payload.data as { visits: PendingVisit[] }).visits
      })
      // create
      .addCase(createDoctorPrescriptionThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(createDoctorPrescriptionThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { prescription: DoctorPrescription }).prescription
        state.isSaving = false
        state.showForm = false
        state.prescriptions = [saved, ...state.prescriptions]
        state.pendingVisits = state.pendingVisits.filter((visit) => visit.id !== saved.appointmentId)
        state.viewId = saved.id // open it so it can be printed straight away
      })
      .addCase(createDoctorPrescriptionThunk.rejected, (state) => {
        state.isSaving = false
      })
      // CHANGED: update
      .addCase(updateDoctorPrescriptionThunk.pending, (state) => {
        state.isSaving = true
      })
      .addCase(updateDoctorPrescriptionThunk.fulfilled, (state, action) => {
        const updated = (action.payload.data as { prescription: DoctorPrescription }).prescription
        state.isSaving = false
        state.showForm = false
        state.editingId = null
        state.prescriptions = state.prescriptions.map((item) => (item.id === updated.id ? updated : item))
      })
      .addCase(updateDoctorPrescriptionThunk.rejected, (state) => {
        state.isSaving = false
      })
  },
})

export const {
  setPrescriptionQuery,
  setPrescriptionViewId,
  openPrescriptionForm,
  startPrescriptionEdit, // CHANGED
  closePrescriptionForm,
} = doctorPrescriptionSlice.actions

export default doctorPrescriptionSlice.reducer