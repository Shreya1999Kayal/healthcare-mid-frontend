import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DonorProfile, DonorProfileDetails } from "../../types/type/blood/donorType/DonorProfile.type"
import {
  deleteDonorProfilePhotoFns,
  getDonorProfileFns,
  saveDonorProfileFns,
  uploadDonorProfilePhotoFns,
} from "../../api/api-function/donor.function"

type DonorProfileState = {
  profile: DonorProfile | null
  profileEditing: boolean
  isLoading: boolean
  isError: string | null
}

const initialState: DonorProfileState = {
  profile: null,
  profileEditing: false,
  isLoading: false,
  isError: null,
}

const profileFromResponse = (response: ApiResponse) =>
  (response.data as { profile?: DonorProfile } | undefined)?.profile

export const getDonorProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "donorProfile/get",
  async (_, { rejectWithValue }) => {
    const response = await getDonorProfileFns()
    return response.success ? response : rejectWithValue(response)
  },
)

export const updateDonorProfileThunk = createAsyncThunk<ApiResponse, DonorProfileDetails, { rejectValue: ApiResponse }>(
  "donorProfile/update",
  async (profile, { rejectWithValue }) => {
    const response = await saveDonorProfileFns({ ...profile, phone: profile.phone.trim() })
    return response.success ? response : rejectWithValue(response)
  },
)

export const uploadDonorProfilePhotoThunk = createAsyncThunk<ApiResponse, File, { rejectValue: ApiResponse }>(
  "donorProfile/uploadPhoto",
  async (photo, { rejectWithValue }) => {
    const response = await uploadDonorProfilePhotoFns(photo)
    return response.success ? response : rejectWithValue(response)
  },
)

export const deleteDonorProfilePhotoThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "donorProfile/deletePhoto",
  async (_, { rejectWithValue }) => {
    const response = await deleteDonorProfilePhotoFns()
    return response.success ? response : rejectWithValue(response)
  },
)

const donorProfileSlice = createSlice({
  name: "donorProfile",
  initialState,
  reducers: {
    setDonorProfileEditing: (state, action: PayloadAction<boolean>) => {
      state.profileEditing = action.payload
      state.isError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDonorProfileThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getDonorProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = profileFromResponse(action.payload) ?? null
      })
      .addCase(getDonorProfileThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the profile."
      })
      .addCase(updateDonorProfileThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(updateDonorProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = profileFromResponse(action.payload) ?? state.profile
        state.profileEditing = false
      })
      .addCase(updateDonorProfileThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not save the profile."
      })
      .addCase(uploadDonorProfilePhotoThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(uploadDonorProfilePhotoThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = profileFromResponse(action.payload) ?? state.profile
      })
      .addCase(uploadDonorProfilePhotoThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not upload the photo."
      })
      .addCase(deleteDonorProfilePhotoThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(deleteDonorProfilePhotoThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = profileFromResponse(action.payload) ?? state.profile
      })
      .addCase(deleteDonorProfilePhotoThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not delete the photo."
      })
  },
})

export const { setDonorProfileEditing } = donorProfileSlice.actions
export default donorProfileSlice.reducer
