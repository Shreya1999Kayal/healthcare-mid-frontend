import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  changeHospitalPasswordFns,
  getHospitalSettingsFns,
  updateHospitalSettingsFns,
} from "../../services/api/api-function/hospital.function"
import { getHospitalSettingsFromResponse } from "../../services/helper/hospitalHelper/hospitalSettings.helper"
import { initialHospitalPasswordForm, initialHospitalPreferences } from "../../constants/hospitalConstants/hospitalSettings.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalSettingsState } from "../../types/interface/hospitalInterface/HospitalSettings.interface"
import type {
  HospitalChangePasswordRequest,
  HospitalPasswordFieldPayload,
  HospitalSettingsUpdateRequest,
} from "../../types/type/hospitalType/HospitalSettings.type"

// CHANGED: new file, hospital Settings (same pattern as patientSettings.slice, form values here instead of useState)

const initialState: HospitalSettingsState = {
  settings: null,
  isSettingsLoading: false,
  isSettingsSaving: false,
  isPasswordSaving: false,
  settingsError: null,
  settingsMessage: "",
  passwordForm: initialHospitalPasswordForm,
  passwordError: "",
  showPasswords: false,
  preferencesForm: initialHospitalPreferences,
}

// ================= THUNKS =================

export const getHospitalSettingsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospitalSettings/getSettings",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalSettingsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateHospitalSettingsThunk = createAsyncThunk<ApiResponse, HospitalSettingsUpdateRequest, { rejectValue: ApiResponse }>(
  "hospitalSettings/updateSettings",
  async (data, { rejectWithValue }) => {
    const response = await updateHospitalSettingsFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const changeHospitalPasswordThunk = createAsyncThunk<ApiResponse, HospitalChangePasswordRequest, { rejectValue: ApiResponse }>(
  "hospitalSettings/changePassword",
  async (data, { rejectWithValue }) => {
    const response = await changeHospitalPasswordFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const hospitalSettingsSlice = createSlice({
  name: "hospitalSettings",
  initialState,
  reducers: {
    setHospitalPasswordField: (state, action: PayloadAction<HospitalPasswordFieldPayload>) => {
      state.passwordForm[action.payload.name] = action.payload.value
      state.passwordError = ""
    },
    setHospitalPasswordError: (state, action: PayloadAction<string>) => {
      state.passwordError = action.payload
    },
    toggleHospitalShowPasswords: (state) => {
      state.showPasswords = !state.showPasswords
    },
    // merge the changed preference into the form
    setHospitalPreference: (state, action: PayloadAction<HospitalSettingsUpdateRequest>) => {
      state.preferencesForm = { ...state.preferencesForm, ...action.payload }
      state.settingsMessage = ""
    },
    setHospitalSettingsMessage: (state, action: PayloadAction<string>) => {
      state.settingsMessage = action.payload
    },
    setHospitalSettingsError: (state, action: PayloadAction<string | null>) => {
      state.settingsError = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // get settings
      .addCase(getHospitalSettingsThunk.pending, (state) => {
        state.isSettingsLoading = true
        state.settingsError = null
      })
      .addCase(getHospitalSettingsThunk.fulfilled, (state, action) => {
        state.isSettingsLoading = false
        state.settings = getHospitalSettingsFromResponse(action.payload)
        state.preferencesForm = state.settings // form starts with the saved values
      })
      .addCase(getHospitalSettingsThunk.rejected, (state, action) => {
        state.isSettingsLoading = false
        state.settingsError = action.payload?.message ?? "Could not load settings."
      })

      // update settings
      .addCase(updateHospitalSettingsThunk.pending, (state) => {
        state.isSettingsSaving = true
        state.settingsError = null
        state.settingsMessage = ""
      })
      .addCase(updateHospitalSettingsThunk.fulfilled, (state, action) => {
        state.isSettingsSaving = false
        state.settings = getHospitalSettingsFromResponse(action.payload)
        state.preferencesForm = state.settings
        state.settingsMessage = action.payload.message
      })
      .addCase(updateHospitalSettingsThunk.rejected, (state, action) => {
        state.isSettingsSaving = false
        state.settingsError = action.payload?.message ?? "Could not save settings."
      })

      // change password
      .addCase(changeHospitalPasswordThunk.pending, (state) => {
        state.isPasswordSaving = true
        state.settingsError = null
        state.settingsMessage = ""
      })
      .addCase(changeHospitalPasswordThunk.fulfilled, (state) => {
        state.isPasswordSaving = false
        state.passwordForm = initialHospitalPasswordForm // clear the typed passwords
        state.showPasswords = false
      })
      .addCase(changeHospitalPasswordThunk.rejected, (state, action) => {
        state.isPasswordSaving = false
        state.settingsError = action.payload?.message ?? "Could not change the password."
      })
  },
})

export const {
  setHospitalPasswordField,
  setHospitalPasswordError,
  toggleHospitalShowPasswords,
  setHospitalPreference,
  setHospitalSettingsMessage,
  setHospitalSettingsError,
} = hospitalSettingsSlice.actions

export default hospitalSettingsSlice.reducer
