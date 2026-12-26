import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { changeDonorPasswordFns } from "../../api/api-function/donor.function"
import { initialDonorPasswordForm } from "../../constants/blood/donorConstants/donorSettings.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonorPasswordFieldPayload, DonorPasswordValues } from "../../types/type/blood/donorType/DonorSettings.type"

type DonorSettingsState = {
  passwordForm: DonorPasswordValues
  passwordError: string
  settingsError: string | null
  isPasswordSaving: boolean
  showPasswords: boolean
}

const initialState: DonorSettingsState = {
  passwordForm: initialDonorPasswordForm,
  passwordError: "",
  settingsError: null,
  isPasswordSaving: false,
  showPasswords: false,
}

export const changeDonorPasswordThunk = createAsyncThunk<ApiResponse, DonorPasswordValues, { rejectValue: ApiResponse }>(
  "donorSettings/changePassword",
  async (values, { rejectWithValue }) => {
    const response = await changeDonorPasswordFns(values)
    if (response.success) return response
    return rejectWithValue(response)
  },
)

const donorSettingsSlice = createSlice({
  name: "donorSettings",
  initialState,
  reducers: {
    setDonorPasswordField(state, action: PayloadAction<DonorPasswordFieldPayload>) {
      state.passwordForm[action.payload.name] = action.payload.value
      state.passwordError = ""
      state.settingsError = null
    },
    setDonorPasswordError(state, action: PayloadAction<string>) {
      state.passwordError = action.payload
    },
    toggleDonorShowPasswords(state) {
      state.showPasswords = !state.showPasswords
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(changeDonorPasswordThunk.pending, (state) => {
        state.isPasswordSaving = true
        state.settingsError = null
      })
      .addCase(changeDonorPasswordThunk.fulfilled, (state) => {
        state.isPasswordSaving = false
        state.passwordForm = initialDonorPasswordForm
        state.passwordError = ""
        state.showPasswords = false
      })
      .addCase(changeDonorPasswordThunk.rejected, (state, action) => {
        state.isPasswordSaving = false
        state.settingsError = action.payload?.message ?? "Could not change the password."
      })
  },
})

export const { setDonorPasswordField, setDonorPasswordError, toggleDonorShowPasswords } = donorSettingsSlice.actions
export default donorSettingsSlice.reducer
