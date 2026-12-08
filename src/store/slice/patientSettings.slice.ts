import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  changePatientPasswordFns,
  getPatientSettingsFns,
  updatePatientSettingsFns,
} from "../../services/api/api-function/patient.function"
import { getPatientSettingsFromResponse } from "../../services/helper/patientHelper/patientSettings.helper"
import { defaultPatientPreferences, initialPatientPasswordForm } from "../../constants/patientConstants/patientSettings.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientSettingsState } from "../../types/interface/patientInterface/PatientSettings.interface"
import type {
  PatientChangePasswordRequest,
  PatientPasswordFieldPayload,
  PatientSettingsUpdateRequest,
} from "../../types/type/patientType/PatientSettings.type"

// CHANGED: new file, patient Settings (same pattern as patientFollowUp.slice, form values here instead of useState)

const initialState: PatientSettingsState = {
  settings: null,
  isSettingsLoading: false,
  isSettingsSaving: false,
  isPasswordSaving: false,
  settingsError: null,
  settingsMessage: "",
  passwordForm: initialPatientPasswordForm,
  passwordError: "",
  showPasswords: false,
  preferencesForm: defaultPatientPreferences,
}

// ================= THUNKS =================

export const getPatientSettingsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientSettings/getSettings",
  async (_, { rejectWithValue }) => {
    const response = await getPatientSettingsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updatePatientSettingsThunk = createAsyncThunk<ApiResponse, PatientSettingsUpdateRequest, { rejectValue: ApiResponse }>(
  "patientSettings/updateSettings",
  async (data, { rejectWithValue }) => {
    const response = await updatePatientSettingsFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const changePatientPasswordThunk = createAsyncThunk<ApiResponse, PatientChangePasswordRequest, { rejectValue: ApiResponse }>(
  "patientSettings/changePassword",
  async (data, { rejectWithValue }) => {
    const response = await changePatientPasswordFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientSettingsSlice = createSlice({
  name: "patientSettings",
  initialState,
  reducers: {
    setPatientPasswordField: (state, action: PayloadAction<PatientPasswordFieldPayload>) => {
      state.passwordForm[action.payload.name] = action.payload.value
      state.passwordError = ""
    },
    setPatientPasswordError: (state, action: PayloadAction<string>) => {
      state.passwordError = action.payload
    },
    togglePatientShowPasswords: (state) => {
      state.showPasswords = !state.showPasswords
    },
    // merge the changed preference into the form
    setPatientPreference: (state, action: PayloadAction<PatientSettingsUpdateRequest>) => {
      state.preferencesForm = { ...state.preferencesForm, ...action.payload }
    },
    setPatientSettingsMessage: (state, action: PayloadAction<string>) => {
      state.settingsMessage = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // get settings
      .addCase(getPatientSettingsThunk.pending, (state) => {
        state.isSettingsLoading = true
        state.settingsError = null
      })
      .addCase(getPatientSettingsThunk.fulfilled, (state, action) => {
        state.isSettingsLoading = false
        state.settings = getPatientSettingsFromResponse(action.payload)
        state.preferencesForm = state.settings // form starts with the saved values
      })
      .addCase(getPatientSettingsThunk.rejected, (state, action) => {
        state.isSettingsLoading = false
        state.settingsError = action.payload?.message ?? "Could not load settings."
      })

      // update settings
      .addCase(updatePatientSettingsThunk.pending, (state) => {
        state.isSettingsSaving = true
        state.settingsError = null
        state.settingsMessage = ""
      })
      .addCase(updatePatientSettingsThunk.fulfilled, (state, action) => {
        state.isSettingsSaving = false
        state.settings = getPatientSettingsFromResponse(action.payload)
        state.preferencesForm = state.settings
        state.settingsMessage = action.payload.message
      })
      .addCase(updatePatientSettingsThunk.rejected, (state, action) => {
        state.isSettingsSaving = false
        state.settingsError = action.payload?.message ?? "Could not save settings."
      })

      // change password
      .addCase(changePatientPasswordThunk.pending, (state) => {
        state.isPasswordSaving = true
        state.settingsError = null
        state.settingsMessage = ""
      })
      .addCase(changePatientPasswordThunk.fulfilled, (state) => {
        state.isPasswordSaving = false
        state.passwordForm = initialPatientPasswordForm // clear the typed passwords
        state.showPasswords = false
      })
      .addCase(changePatientPasswordThunk.rejected, (state, action) => {
        state.isPasswordSaving = false
        state.settingsError = action.payload?.message ?? "Could not change the password."
      })
  },
})

export const {
  setPatientPasswordField,
  setPatientPasswordError,
  togglePatientShowPasswords,
  setPatientPreference,
  setPatientSettingsMessage,
} = patientSettingsSlice.actions

export default patientSettingsSlice.reducer
