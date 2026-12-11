import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit" // CHANGED
import {
  getBloodBankVerificationFns,
  resubmitBloodBankVerificationFns,
  submitBloodBankVerificationFns,
} from "../../services/api/api-function/bloodBank.function"
import {
  getBloodBankVerificationFromResponse,
  toBloodBankFormData,
} from "../../services/helper/blood/bloodBankHelper/bloodBankVerification.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodBankState } from "../../types/interface/blood/bloodBankInterface/BloodBankVerification.interface"
import type { BloodBankVerificationSubmitRequest } from "../../types/type/blood/bloodBankType/BloodBankVerification.type"
import type { RootState } from "../../types/type/redux.type"
import {
  deleteBloodBankPhotoFns, // CHANGED
  getBloodBankProfileFns, // CHANGED
  updateBloodBankProfileFns, // CHANGED
  uploadBloodBankPhotoFns, // CHANGED
} from "../../services/api/api-function/bloodBank.function" // CHANGED
import type { BloodBankProfile, BloodBankProfileDetails } from "../../types/type/blood/bloodBankType/BloodBankProfile.type" // CHANGED

// CHANGED: real data replaces the mock bloodBankAccounts
const initialState: BloodBankState = {
  verification: null,
  profile: null, // CHANGED
  profileEditing: false, // CHANGED
  isLoading: false,
  isError: null,
}

export const getBloodBankVerificationThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBank/getVerification",
  async (_, { rejectWithValue }) => {
    // not using try catch here, errors are already handled in bloodBank.function.ts
    const response = await getBloodBankVerificationFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const submitBloodBankVerificationThunk = createAsyncThunk<
  ApiResponse,
  BloodBankVerificationSubmitRequest,
  { state: RootState; rejectValue: ApiResponse }
>("bloodBank/submitVerification", async ({ details, documents }, { getState, rejectWithValue }) => {
  const payload = toBloodBankFormData(details, documents)

  // rejected -> PUT (send again), otherwise POST (first time)
  const status = getState().bloodBank.verification?.status
  const response =
    status === "rejected" ? await resubmitBloodBankVerificationFns(payload) : await submitBloodBankVerificationFns(payload)

  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// CHANGED: reads data.profile from every profile reply
const getProfileFromResponse = (response: ApiResponse) => (response.data as { profile: BloodBankProfile }).profile

// ================= PROFILE ================= (CHANGED)
export const getBloodBankProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBank/getProfile",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankProfileFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateBloodBankProfileThunk = createAsyncThunk<ApiResponse, BloodBankProfileDetails, { rejectValue: ApiResponse }>(
  "bloodBank/updateProfile",
  async (data, { rejectWithValue }) => {
    const payload = { ...data, phone: data.phone.replace(/\s/g, "") } // backend wants exactly 10 digits
    const response = await updateBloodBankProfileFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const uploadBloodBankPhotoThunk = createAsyncThunk<ApiResponse, File, { rejectValue: ApiResponse }>(
  "bloodBank/uploadPhoto",
  async (photo, { rejectWithValue }) => {
    const response = await uploadBloodBankPhotoFns(photo)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteBloodBankPhotoThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBank/deletePhoto",
  async (_, { rejectWithValue }) => {
    const response = await deleteBloodBankPhotoFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const bloodBankSlice = createSlice({
  name: "bloodBank",
  initialState,
  reducers: {
    // CHANGED: Profile page view / edit mode
    setBloodBankProfileEditing: (state, action: PayloadAction<boolean>) => {
      state.profileEditing = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // get verification
      .addCase(getBloodBankVerificationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankVerificationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.verification = getBloodBankVerificationFromResponse(action.payload)
      })
      .addCase(getBloodBankVerificationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the verification."
      })

      // submit / resubmit verification
      .addCase(submitBloodBankVerificationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(submitBloodBankVerificationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.verification = getBloodBankVerificationFromResponse(action.payload) // now pending
      })
      .addCase(submitBloodBankVerificationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not send the verification."
      })

      // ================= PROFILE ================= (CHANGED)
      .addCase(getBloodBankProfileThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodBankProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(getBloodBankProfileThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the profile."
      })

      .addCase(updateBloodBankProfileThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(updateBloodBankProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = getProfileFromResponse(action.payload)
        state.profileEditing = false
        // sidebar / topbar read the name and city from verification
        if (state.verification && state.profile) {
          state.verification.details.bankName = state.profile.bankName
          state.verification.details.city = state.profile.city
        }
      })
      .addCase(updateBloodBankProfileThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not save the profile."
      })

      .addCase(uploadBloodBankPhotoThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(uploadBloodBankPhotoThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(uploadBloodBankPhotoThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not upload the photo."
      })

      .addCase(deleteBloodBankPhotoThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(deleteBloodBankPhotoThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(deleteBloodBankPhotoThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not delete the photo."
      })
  },
})

export const { setBloodBankProfileEditing } = bloodBankSlice.actions // CHANGED
export default bloodBankSlice.reducer
