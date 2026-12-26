import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit"
import {
  getMyCampRegistrationsFns,
  respondToCampInviteFns,
  leaveCampFns, // CHANGED
  getUpcomingCampsFns, // CHANGED
  registerForCampFns, // CHANGED
} from "../../api/api-function/donorCampInviteapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type {
  DonorCampRegistration,
  DonorUpcomingCamp, // CHANGED
} from "../../types/type/blood/donorType/DonorCampInvite.type"

// CHANGED: "find" tab added for self sign-up
export type DonorCampInviteTab = "find" | "pending" | "accepted" | "declined" | "expired"

type DonorCampInviteState = {
  registrations: DonorCampRegistration[]
  upcomingCamps: DonorUpcomingCamp[] // CHANGED
  selectedTab: DonorCampInviteTab
  isLoading: boolean
  isSubmitting: boolean
  error: string
  message: string // CHANGED: success text after register
}

const initialState: DonorCampInviteState = {
  registrations: [],
  upcomingCamps: [], // CHANGED
  selectedTab: "pending",
  isLoading: false,
  isSubmitting: false,
  error: "",
  message: "", // CHANGED
}

export const getMyCampRegistrationsThunk = createAsyncThunk<
  DonorCampRegistration[],
  void,
  { rejectValue: string }
>("donorCampInvites/getMine", async (_, { rejectWithValue }) => {
  const response: ApiResponse = await getMyCampRegistrationsFns()
  if (!response.success) return rejectWithValue(response.message)
  const data = response.data as { registrations?: DonorCampRegistration[] } | undefined
  return data?.registrations ?? []
})

// CHANGED: load upcoming camps
export const getUpcomingCampsThunk = createAsyncThunk<
  DonorUpcomingCamp[],
  void,
  { rejectValue: string }
>("donorCampInvites/getUpcoming", async (_, { rejectWithValue }) => {
  const response: ApiResponse = await getUpcomingCampsFns()
  if (!response.success) return rejectWithValue(response.message)
  const data = response.data as { camps?: DonorUpcomingCamp[] } | undefined
  return data?.camps ?? []
})

// CHANGED: self register for one camp
export const registerForCampThunk = createAsyncThunk<
  DonorCampRegistration,
  string,
  { rejectValue: string }
>("donorCampInvites/register", async (bloodCampId, { rejectWithValue }) => {
  const response: ApiResponse = await registerForCampFns(bloodCampId)
  if (!response.success) return rejectWithValue(response.message)
  const data = response.data as { registration?: DonorCampRegistration } | undefined
  if (!data?.registration) return rejectWithValue("The server did not return the registration.")
  return data.registration
})

// CHANGED: leave a joined camp, returns the registration id
export const leaveCampThunk = createAsyncThunk<string, string, { rejectValue: string }>(
  "donorCampInvites/leave",
  async (registrationId, { rejectWithValue }) => {
    const response: ApiResponse = await leaveCampFns(registrationId)
    if (!response.success) return rejectWithValue(response.message)
    return registrationId
  },
)

export const respondToCampInviteThunk = createAsyncThunk<
  DonorCampRegistration,
  { registrationId: string; accept: boolean },
  { rejectValue: string }
>("donorCampInvites/respond", async ({ registrationId, accept }, { rejectWithValue }) => {
  const response: ApiResponse = await respondToCampInviteFns(registrationId, accept)
  if (!response.success) return rejectWithValue(response.message)
  const data = response.data as { registration?: DonorCampRegistration } | undefined
  if (!data?.registration) return rejectWithValue("The server did not return the updated invite.")
  return data.registration
})

const donorCampInviteSlice = createSlice({
  name: "donorCampInvites",
  initialState,
  reducers: {
    setDonorCampInviteTab(state, action: PayloadAction<DonorCampInviteTab>) {
      state.selectedTab = action.payload
      state.message = "" // CHANGED
      state.error = "" // CHANGED
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMyCampRegistrationsThunk.pending, (state) => {
        state.isLoading = true
        state.error = ""
      })
      .addCase(getMyCampRegistrationsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.registrations = action.payload
      })
      .addCase(getMyCampRegistrationsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? "Could not load camp invites."
      })
      // CHANGED: upcoming camps
      .addCase(getUpcomingCampsThunk.pending, (state) => {
        state.isLoading = true
        state.error = ""
      })
      .addCase(getUpcomingCampsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.upcomingCamps = action.payload
      })
      .addCase(getUpcomingCampsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload ?? "Could not load camps."
      })
      // CHANGED: register -> add to my list + mark the camp as joined
      .addCase(registerForCampThunk.pending, (state) => {
        state.isSubmitting = true
        state.error = ""
        state.message = ""
      })
      .addCase(registerForCampThunk.fulfilled, (state, action) => {
        state.isSubmitting = false
        state.registrations = [action.payload, ...state.registrations]
        state.upcomingCamps = state.upcomingCamps.map((camp) =>
          camp.id === action.payload.bloodCampId
            ? { ...camp, myStatus: action.payload.status, registrationId: action.payload.id }
            : camp,
        )
        state.message = "You are registered for this camp."
      })
      .addCase(registerForCampThunk.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload ?? "Could not register for the camp."
      })
      // CHANGED: leave -> remove from my list + the camp can be joined again
      .addCase(leaveCampThunk.pending, (state) => {
        state.isSubmitting = true
        state.error = ""
        state.message = ""
      })
      .addCase(leaveCampThunk.fulfilled, (state, action) => {
        state.isSubmitting = false
        state.registrations = state.registrations.filter((registration) => registration.id !== action.payload)
        state.upcomingCamps = state.upcomingCamps.map((camp) =>
          camp.registrationId === action.payload ? { ...camp, myStatus: "", registrationId: "" } : camp,
        )
        state.message = "You left this camp."
      })
      .addCase(leaveCampThunk.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload ?? "Could not leave the camp."
      })
      .addCase(respondToCampInviteThunk.pending, (state) => {
        state.isSubmitting = true
        state.error = ""
      })
      .addCase(respondToCampInviteThunk.fulfilled, (state, action) => {
        state.isSubmitting = false
        state.registrations = state.registrations.map((registration) =>
          registration.id === action.payload.id ? action.payload : registration,
        )
      })
      .addCase(respondToCampInviteThunk.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload ?? "Could not respond to the invite."
      })
  },
})

export const { setDonorCampInviteTab } = donorCampInviteSlice.actions
export default donorCampInviteSlice.reducer
