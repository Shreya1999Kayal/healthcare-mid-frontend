import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { changeBloodBankPasswordFns } from "../../api/api-function/bloodBank.function"
import { initialBloodBankPasswordForm } from "../../constants/blood/bloodBankConstants/bloodBankSettings.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodBankSettingsState } from "../../types/interface/blood/bloodBankInterface/BloodBankSettings.interface"
import type {
  BloodBankPasswordFieldPayload,
  BloodBankPasswordValues,
} from "../../types/type/blood/bloodBankType/BloodBankSettings.type"

// CHANGED: new file, blood bank Settings password (same pattern as hospitalSettings.slice, no useState)

const initialState: BloodBankSettingsState = {
  passwordForm: initialBloodBankPasswordForm,
  passwordError: "",
  showPasswords: false,
  isPasswordSaving: false,
  settingsError: null,
}

// ================= THUNKS =================

export const changeBloodBankPasswordThunk = createAsyncThunk<ApiResponse, BloodBankPasswordValues, { rejectValue: ApiResponse }>(
  "bloodBankSettings/changePassword",
  async (data, { rejectWithValue }) => {
    const response = await changeBloodBankPasswordFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const bloodBankSettingsSlice = createSlice({
  name: "bloodBankSettings",
  initialState,
  reducers: {
    setBloodBankPasswordField: (state, action: PayloadAction<BloodBankPasswordFieldPayload>) => {
      state.passwordForm[action.payload.name] = action.payload.value
      state.passwordError = "" // typing again hides the old errors
      state.settingsError = null
    },
    setBloodBankPasswordError: (state, action: PayloadAction<string>) => {
      state.passwordError = action.payload
    },
    toggleBloodBankShowPasswords: (state) => {
      state.showPasswords = !state.showPasswords
    },
  },
  extraReducers: (builder) => {
    builder
      // change password
      .addCase(changeBloodBankPasswordThunk.pending, (state) => {
        state.isPasswordSaving = true
        state.settingsError = null
      })
      .addCase(changeBloodBankPasswordThunk.fulfilled, (state) => {
        state.isPasswordSaving = false
        state.passwordForm = initialBloodBankPasswordForm // clear the typed passwords
        state.showPasswords = false
      })
      .addCase(changeBloodBankPasswordThunk.rejected, (state, action) => {
        state.isPasswordSaving = false
        state.settingsError = action.payload?.message ?? "Could not change the password."
      })
  },
})

export const { setBloodBankPasswordField, setBloodBankPasswordError, toggleBloodBankShowPasswords } = bloodBankSettingsSlice.actions

export default bloodBankSettingsSlice.reducer
