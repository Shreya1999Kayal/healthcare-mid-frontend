import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  createPatientProfileFns,
  deletePatientPhotoFns,
  deletePatientProfileFns,
  getPatientProfileFns,
  updatePatientProfileFns,
  uploadPatientPhotoFns,
} from "../../services/api/api-function/patient.function"
import {
  getPatientProfileFromResponse,
  toPatientPhotoFormData,
  toPatientProfileForm,
} from "../../services/helper/patientHelper/patientProfile.helper"
import { emptyPatientProfileForm } from "../../constants/patientConstants/patientProfile.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientState } from "../../types/interface/patientInterface/PatientProfile.interface"
import type { PatientProfileErrors } from "../../types/type/patientType/PatientDashboard.type"
import type { PatientProfileFieldPayload, PatientProfileRequest } from "../../types/type/patientType/PatientProfile.type"

const initialState: PatientState = {
  profile: null,
  isProfileLoading: false,
  isProfileSaving: false,
  isPhotoLoading: false,
  profileError: null,
  profileMessage: "",
  isProfileEditing: false,
  profileForm: emptyPatientProfileForm,
  profileErrors: {},
}

// ================= PROFILE THUNKS =================

export const getPatientProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patient/getProfile",
  async (_, { rejectWithValue }) => {
    const response = await getPatientProfileFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createPatientProfileThunk = createAsyncThunk<ApiResponse, PatientProfileRequest, { rejectValue: ApiResponse }>(
  "patient/createProfile",
  async (data, { rejectWithValue }) => {
    const response = await createPatientProfileFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updatePatientProfileThunk = createAsyncThunk<ApiResponse, PatientProfileRequest, { rejectValue: ApiResponse }>(
  "patient/updateProfile",
  async (data, { rejectWithValue }) => {
    const response = await updatePatientProfileFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deletePatientProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patient/deleteProfile",
  async (_, { rejectWithValue }) => {
    const response = await deletePatientProfileFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const uploadPatientPhotoThunk = createAsyncThunk<ApiResponse, File, { rejectValue: ApiResponse }>(
  "patient/uploadPhoto",
  async (file, { rejectWithValue }) => {
    const response = await uploadPatientPhotoFns(toPatientPhotoFormData(file))
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deletePatientPhotoThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patient/deletePhoto",
  async (_, { rejectWithValue }) => {
    const response = await deletePatientPhotoFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientSlice = createSlice({
  name: "patient",
  initialState,
  reducers: {
    // Add -> empty form with name/email/phone; Edit -> saved values
    openPatientProfileForm: (state) => {
      state.profileForm = state.profile ? toPatientProfileForm(state.profile) : emptyPatientProfileForm
      state.profileErrors = {}
      state.profileError = null
      state.profileMessage = ""
      state.isProfileEditing = true
    },
    closePatientProfileForm: (state) => {
      state.isProfileEditing = false
      state.profileErrors = {}
    },
    // one input changed -> its error is cleared
    setPatientProfileField: (state, action: PayloadAction<PatientProfileFieldPayload>) => {
      state.profileForm = { ...state.profileForm, [action.payload.name]: action.payload.value }
      state.profileErrors = { ...state.profileErrors, [action.payload.name]: "" }
    },
    setPatientProfileErrors: (state, action: PayloadAction<PatientProfileErrors>) => {
      state.profileErrors = action.payload
    },
    // e.g. wrong photo type, before calling the API
    setPatientProfileError: (state, action: PayloadAction<string | null>) => {
      state.profileError = action.payload
      state.profileMessage = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // get profile
      .addCase(getPatientProfileThunk.pending, (state) => {
        state.isProfileLoading = true
        state.profileError = null
      })
      .addCase(getPatientProfileThunk.fulfilled, (state, action) => {
        state.isProfileLoading = false
        state.profile = getPatientProfileFromResponse(action.payload)
      })
      .addCase(getPatientProfileThunk.rejected, (state, action) => {
        state.isProfileLoading = false
        state.profileError = action.payload?.message ?? "Could not load your profile."
      })

      // add profile
      .addCase(createPatientProfileThunk.pending, (state) => {
        state.isProfileSaving = true
        state.profileError = null
      })
      .addCase(createPatientProfileThunk.fulfilled, (state, action) => {
        state.isProfileSaving = false
        state.profile = getPatientProfileFromResponse(action.payload)
        state.isProfileEditing = false
        state.profileMessage = action.payload.message
      })
      .addCase(createPatientProfileThunk.rejected, (state, action) => {
        state.isProfileSaving = false
        state.profileError = action.payload?.message ?? "Could not add your profile."
      })

      // edit profile
      .addCase(updatePatientProfileThunk.pending, (state) => {
        state.isProfileSaving = true
        state.profileError = null
      })
      .addCase(updatePatientProfileThunk.fulfilled, (state, action) => {
        state.isProfileSaving = false
        state.profile = getPatientProfileFromResponse(action.payload)
        state.isProfileEditing = false
        state.profileMessage = action.payload.message
      })
      .addCase(updatePatientProfileThunk.rejected, (state, action) => {
        state.isProfileSaving = false
        state.profileError = action.payload?.message ?? "Could not save your profile."
      })

      // delete profile -> backend sends the empty profile (isAdded false)
      .addCase(deletePatientProfileThunk.pending, (state) => {
        state.isProfileSaving = true
        state.profileError = null
      })
      .addCase(deletePatientProfileThunk.fulfilled, (state, action) => {
        state.isProfileSaving = false
        state.profile = getPatientProfileFromResponse(action.payload)
        state.profileMessage = action.payload.message
      })
      .addCase(deletePatientProfileThunk.rejected, (state, action) => {
        state.isProfileSaving = false
        state.profileError = action.payload?.message ?? "Could not delete your profile."
      })

      // upload photo
      .addCase(uploadPatientPhotoThunk.pending, (state) => {
        state.isPhotoLoading = true
        state.profileError = null
      })
      .addCase(uploadPatientPhotoThunk.fulfilled, (state, action) => {
        state.isPhotoLoading = false
        state.profile = getPatientProfileFromResponse(action.payload)
        state.profileMessage = action.payload.message
      })
      .addCase(uploadPatientPhotoThunk.rejected, (state, action) => {
        state.isPhotoLoading = false
        state.profileError = action.payload?.message ?? "Could not upload the photo."
      })

      // delete photo
      .addCase(deletePatientPhotoThunk.pending, (state) => {
        state.isPhotoLoading = true
        state.profileError = null
      })
      .addCase(deletePatientPhotoThunk.fulfilled, (state, action) => {
        state.isPhotoLoading = false
        state.profile = getPatientProfileFromResponse(action.payload)
        state.profileMessage = action.payload.message
      })
      .addCase(deletePatientPhotoThunk.rejected, (state, action) => {
        state.isPhotoLoading = false
        state.profileError = action.payload?.message ?? "Could not delete the photo."
      })
  },
})

export const {
  openPatientProfileForm,
  closePatientProfileForm,
  setPatientProfileField,
  setPatientProfileErrors,
  setPatientProfileError,
} = patientSlice.actions

export default patientSlice.reducer
