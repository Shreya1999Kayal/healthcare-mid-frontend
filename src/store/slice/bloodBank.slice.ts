import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit" // CHANGED
import {
  getBloodBankHospitalsFns, // CHANGED
  getBloodBankVerificationFns,
  resubmitBloodBankVerificationFns,
  submitBloodBankVerificationFns,
} from "../../api/api-function/bloodBank.function"
import {
  getBloodBankVerificationFromResponse,
  toBloodBankFormData,
} from "../../services/helper/blood/bloodBankHelper/bloodBankVerification.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodBankState } from "../../types/interface/blood/bloodBankInterface/BloodBankVerification.interface"
import type { BloodBankHospitalOption, BloodBankVerificationSubmitRequest } from "../../types/type/blood/bloodBankType/BloodBankVerification.type"
import type { RootState } from "../../types/type/redux.type"
import {
  deleteBloodBankPhotoFns, // CHANGED
  getBloodBankProfileFns, // CHANGED
  updateBloodBankProfileFns, // CHANGED
  uploadBloodBankPhotoFns, // CHANGED
} from "../../api/api-function/bloodBank.function" // CHANGED
import type { BloodBankProfile, BloodBankProfileDetails } from "../../types/type/blood/bloodBankType/BloodBankProfile.type" // CHANGED
import { updateCampProfileThunk } from "./campProfile.slice" // CHANGED: camp Profile keeps sidebar name / city in sync
import { BLOOD_BANK_VERIFICATION_SENT_MESSAGE } from "../../constants/blood/bloodBankConstants/bloodBankVerification.constants" // CHANGED

// CHANGED: real data replaces the mock bloodBankAccounts
const initialState: BloodBankState = {
  verification: null,
  profile: null, // CHANGED
  profileEditing: false, // CHANGED
  verificationEditing: false, // CHANGED: form closed at start
  verificationMessage: "", // CHANGED: no message at start
  hospitalOptions: [], // CHANGED: filled only from the API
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

// CHANGED: approved hospitals for the "Linked hospital" dropdown
export const getBloodBankHospitalsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodBank/getHospitals",
  async (_, { rejectWithValue }) => {
    const response = await getBloodBankHospitalsFns()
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
    // CHANGED: open / close the Verification form; opening or closing also hides the old message
    setBloodBankVerificationEditing: (state, action: PayloadAction<boolean>) => {
      state.verificationEditing = action.payload
      state.verificationMessage = ""
    },
    // CHANGED: used when the user leaves the Verification page
    clearBloodBankVerificationMessage: (state) => {
      state.verificationMessage = ""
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

      // CHANGED: linked hospital dropdown
      .addCase(getBloodBankHospitalsThunk.fulfilled, (state, action) => {
        state.hospitalOptions = (action.payload.data as { hospitals: BloodBankHospitalOption[] }).hospitals
      })

      // submit / resubmit verification
      .addCase(submitBloodBankVerificationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
        state.verificationMessage = "" // CHANGED: hide the old message while sending
      })
      .addCase(submitBloodBankVerificationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.verification = getBloodBankVerificationFromResponse(action.payload) // now pending
        state.verificationEditing = false // CHANGED: close the form (was setEditing(false) in the page)
        state.verificationMessage = BLOOD_BANK_VERIFICATION_SENT_MESSAGE // CHANGED: was setMessage(...) in the page
      })
      .addCase(submitBloodBankVerificationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not send the verification."
        // form stays open so the user can fix and send again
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

      // CHANGED: camp saved its profile -> sidebar / topbar read name and city from verification
      .addCase(updateCampProfileThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { profile: { bankName: string; city: string } }).profile
        if (state.verification) {
          state.verification.details.bankName = saved.bankName
          state.verification.details.city = saved.city
        }
      })
  },
})

export const {
  setBloodBankProfileEditing,
  setBloodBankVerificationEditing, // CHANGED
  clearBloodBankVerificationMessage, // CHANGED
} = bloodBankSlice.actions
export default bloodBankSlice.reducer
