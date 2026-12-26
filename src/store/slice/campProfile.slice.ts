import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import { getCampPartnerBanksFns, getCampProfileFns, updateCampProfileFns } from "../../api/api-function/campProfileapi.function"
import { deleteBloodBankPhotoFns, uploadBloodBankPhotoFns } from "../../api/api-function/bloodBank.function" // same photo API
import { toCampProfileForm } from "../../services/helper/blood/campHelper/campProfile.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampProfileState } from "../../types/interface/blood/campInterface/CampProfile.interface"
import type { CampPartnerBank, CampProfile, CampProfileDetails, CampProfileErrors } from "../../types/type/blood/campType/CampProfile.type"

const initialState: CampProfileState = {
  profile: null,
  partnerBanks: [],
  profileEditing: false,
  form: null,
  formErrors: {},
  isLoading: false,
  isError: null,
}

const getProfileFromResponse = (response: ApiResponse) => (response.data as { profile: CampProfile }).profile
// photo API sends the bank-shaped profile; only photoUrl is needed from it
const getPhotoUrlFromResponse = (response: ApiResponse) => (response.data as { profile: { photoUrl: string } }).profile.photoUrl

export const getCampProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "campProfile/getProfile",
  async (_, { rejectWithValue }) => {
    const response = await getCampProfileFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateCampProfileThunk = createAsyncThunk<ApiResponse, CampProfileDetails, { rejectValue: ApiResponse }>(
  "campProfile/updateProfile",
  async (data, { rejectWithValue }) => {
    const payload = { ...data, phone: data.phone.replace(/\s/g, "") } // backend wants exactly 10 digits
    const response = await updateCampProfileFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getCampPartnerBanksThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "campProfile/getPartnerBanks",
  async (_, { rejectWithValue }) => {
    const response = await getCampPartnerBanksFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const uploadCampPhotoThunk = createAsyncThunk<ApiResponse, File, { rejectValue: ApiResponse }>(
  "campProfile/uploadPhoto",
  async (photo, { rejectWithValue }) => {
    const response = await uploadBloodBankPhotoFns(photo)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteCampPhotoThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "campProfile/deletePhoto",
  async (_, { rejectWithValue }) => {
    const response = await deleteBloodBankPhotoFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const campProfileSlice = createSlice({
  name: "campProfile",
  initialState,
  reducers: {
    // CHANGED: Edit -> copy the saved profile into the form
    startCampProfileEdit: (state) => {
      if (!state.profile) return
      state.form = toCampProfileForm(state.profile)
      state.formErrors = {}
      state.profileEditing = true
    },
    cancelCampProfileEdit: (state) => {
      state.form = null
      state.formErrors = {}
      state.profileEditing = false
    },
    // CHANGED: one field typed -> save it and clear its error (replaces setForm / setErrors)
    setCampProfileField: (state, action: PayloadAction<{ name: keyof CampProfileDetails; value: string }>) => {
      if (!state.form) return
      state.form[action.payload.name] = action.payload.value
      state.formErrors[action.payload.name] = undefined
    },
    setCampProfileErrors: (state, action: PayloadAction<CampProfileErrors>) => {
      state.formErrors = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // get profile
      .addCase(getCampProfileThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getCampProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(getCampProfileThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the profile."
      })

      // update profile
      .addCase(updateCampProfileThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(updateCampProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = getProfileFromResponse(action.payload)
        state.profileEditing = false
        state.form = null
      })
      .addCase(updateCampProfileThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not save the profile."
        // form stays open so the user can fix and save again
      })

      // partner bank list
      .addCase(getCampPartnerBanksThunk.fulfilled, (state, action) => {
        state.partnerBanks = (action.payload.data as { partnerBanks: CampPartnerBank[] }).partnerBanks
      })
      .addCase(getCampPartnerBanksThunk.rejected, (state, action) => {
        state.isError = action.payload?.message ?? "Could not load blood banks."
      })

      // photo
      .addCase(uploadCampPhotoThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(uploadCampPhotoThunk.fulfilled, (state, action) => {
        state.isLoading = false
        if (state.profile) state.profile.photoUrl = getPhotoUrlFromResponse(action.payload)
      })
      .addCase(uploadCampPhotoThunk.rejected, (state) => {
        state.isLoading = false
      })
      .addCase(deleteCampPhotoThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(deleteCampPhotoThunk.fulfilled, (state) => {
        state.isLoading = false
        if (state.profile) state.profile.photoUrl = ""
      })
      .addCase(deleteCampPhotoThunk.rejected, (state) => {
        state.isLoading = false
      })
  },
})

export const { startCampProfileEdit, cancelCampProfileEdit, setCampProfileField, setCampProfileErrors } = campProfileSlice.actions
export default campProfileSlice.reducer
