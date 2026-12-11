import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  changeAdminPasswordFns,
  deleteAdminPhotoFns,
  getAdminProfileFns,
  updateAdminPhotoFns,
  updateAdminProfileFns,
} from "../../services/api/api-function/adminProfileapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminProfileState } from "../../types/interface/adminInterface/AdminDashboard.interface"
import type {
  AdminChangePasswordRequest,
  AdminPasswordFieldPayload,
  AdminProfile,
} from "../../types/type/adminType/AdminDashboard.type"

// CHANGED: new file, same pattern as admin.slice / patientSettings.slice

const emptyPasswordForm: AdminChangePasswordRequest = { currentPassword: "", newPassword: "", confirmPassword: "" }

const initialState: AdminProfileState = {
  profile: null,
  nameInput: "",
  passwordForm: emptyPasswordForm,
  passwordError: "",
  isLoading: false,
  isSaving: false,
  isError: null,
}

// backend sends data.profile
const getProfileFromResponse = (response: ApiResponse) => (response.data as { profile: AdminProfile }).profile

// ================= THUNKS =================
// not using try catch here, errors are already handled in adminProfileapi.function.ts

export const getAdminProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "adminProfile/getProfile",
  async (_, { rejectWithValue }) => {
    const response = await getAdminProfileFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateAdminProfileThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminProfile/updateProfile",
  async (name, { rejectWithValue }) => {
    const response = await updateAdminProfileFns(name)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateAdminPhotoThunk = createAsyncThunk<ApiResponse, FormData, { rejectValue: ApiResponse }>(
  "adminProfile/updatePhoto",
  async (data, { rejectWithValue }) => {
    const response = await updateAdminPhotoFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteAdminPhotoThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "adminProfile/deletePhoto",
  async (_, { rejectWithValue }) => {
    const response = await deleteAdminPhotoFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const changeAdminPasswordThunk = createAsyncThunk<ApiResponse, AdminChangePasswordRequest, { rejectValue: ApiResponse }>(
  "adminProfile/changePassword",
  async (data, { rejectWithValue }) => {
    const response = await changeAdminPasswordFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
const adminProfileSlice = createSlice({
  name: "adminProfile",
  initialState,
  reducers: {
    setAdminName: (state, action: PayloadAction<string>) => {
      state.nameInput = action.payload
    },
    setAdminPasswordField: (state, action: PayloadAction<AdminPasswordFieldPayload>) => {
      state.passwordForm[action.payload.name] = action.payload.value
      state.passwordError = ""
    },
    setAdminPasswordError: (state, action: PayloadAction<string>) => {
      state.passwordError = action.payload
    },
    resetAdminProfile: () => initialState, // logout
  },
  extraReducers: (builder) => {
    builder
      // get profile
      .addCase(getAdminProfileThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = getProfileFromResponse(action.payload)
        state.nameInput = state.profile.name // form starts with the saved name
      })
      .addCase(getAdminProfileThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the profile."
      })

      // update name
      .addCase(updateAdminProfileThunk.pending, (state) => {
        state.isSaving = true
        state.isError = null
      })
      .addCase(updateAdminProfileThunk.fulfilled, (state, action) => {
        state.isSaving = false
        state.profile = getProfileFromResponse(action.payload) // header + sidebar refresh
        state.nameInput = state.profile.name
      })
      .addCase(updateAdminProfileThunk.rejected, (state, action) => {
        state.isSaving = false
        state.isError = action.payload?.message ?? "Could not update the profile."
      })

      // upload photo
      .addCase(updateAdminPhotoThunk.pending, (state) => {
        state.isSaving = true
        state.isError = null
      })
      .addCase(updateAdminPhotoThunk.fulfilled, (state, action) => {
        state.isSaving = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(updateAdminPhotoThunk.rejected, (state, action) => {
        state.isSaving = false
        state.isError = action.payload?.message ?? "Could not upload the photo."
      })

      // delete photo
      .addCase(deleteAdminPhotoThunk.pending, (state) => {
        state.isSaving = true
        state.isError = null
      })
      .addCase(deleteAdminPhotoThunk.fulfilled, (state, action) => {
        state.isSaving = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(deleteAdminPhotoThunk.rejected, (state, action) => {
        state.isSaving = false
        state.isError = action.payload?.message ?? "Could not remove the photo."
      })

      // change password
      .addCase(changeAdminPasswordThunk.pending, (state) => {
        state.isSaving = true
        state.isError = null
      })
      .addCase(changeAdminPasswordThunk.fulfilled, (state) => {
        state.isSaving = false
        state.passwordForm = emptyPasswordForm // clear the typed passwords
      })
      .addCase(changeAdminPasswordThunk.rejected, (state, action) => {
        state.isSaving = false
        state.isError = action.payload?.message ?? "Could not change the password."
      })
  },
})

export const { setAdminName, setAdminPasswordField, setAdminPasswordError, resetAdminProfile } = adminProfileSlice.actions

export default adminProfileSlice.reducer
