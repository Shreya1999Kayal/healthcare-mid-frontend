import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  addCampOutsiderFns,
  getCampDonorsFns,
  getCampEligibleDonorsFns,
  inviteCampDonorsFns,
  removeCampDonorFns,
  updateCampDonorStatusFns,
  updateCampDonorUnitsFns, // CHANGED
} from "../../api/api-function/campDonorapi.function"
import { ALL_CAMPS, emptyCampOutsider } from "../../constants/blood/campConstants/campDonor.constants"
import { ALL_GROUPS } from "../../constants/public/bloods.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { CampDonorState } from "../../types/interface/blood/campInterface/CampDonor.interface"
import type {
  CampDonorFilter,
  CampDonorRow,
  CampDonorTypeFilter,
  CampEligibleDonor,
  CampMarkStatus,
  CampOutsiderErrors,
  CampOutsiderPayload,
  CampOutsiderValues,
  CampStatusPayload,
} from "../../types/type/blood/campType/CampDonor.type"

// CHANGED: real camp Donors (category slice pattern, same as campEvent.slice)
const initialState: CampDonorState = {
  rows: [],
  selectedCampId: ALL_CAMPS,
  search: "",
  group: ALL_GROUPS,
  filter: "all",
  typeFilter: "all",
  outsiderOpen: false,
  outsiderForm: emptyCampOutsider,
  outsiderErrors: {},
  inviteOpen: false,
  inviteGroup: ALL_GROUPS,
  eligible: [],
  selectedDonorIds: [],
  markTarget: null,
  markStatus: "attended",
  markUnits: "1",
  markReason: "",
  modalError: "",
  isLoading: false,
  isError: null,
}

export const getCampDonorsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "campDonor/getDonors",
  async (bloodCampId, { rejectWithValue }) => {
    const response = await getCampDonorsFns(bloodCampId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getCampEligibleDonorsThunk = createAsyncThunk<ApiResponse, { bloodCampId: string; bloodGroup: string }, { rejectValue: ApiResponse }>(
  "campDonor/getEligible",
  async ({ bloodCampId, bloodGroup }, { rejectWithValue }) => {
    const response = await getCampEligibleDonorsFns(bloodCampId, bloodGroup)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const addCampOutsiderThunk = createAsyncThunk<ApiResponse, CampOutsiderPayload, { rejectValue: ApiResponse }>(
  "campDonor/addOutsider",
  async (data, { rejectWithValue }) => {
    const response = await addCampOutsiderFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const inviteCampDonorsThunk = createAsyncThunk<ApiResponse, { bloodCampId: string; donorIds: string[] }, { rejectValue: ApiResponse }>(
  "campDonor/invite",
  async ({ bloodCampId, donorIds }, { rejectWithValue }) => {
    const response = await inviteCampDonorsFns(bloodCampId, donorIds)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateCampDonorStatusThunk = createAsyncThunk<ApiResponse, { id: string; data: CampStatusPayload }, { rejectValue: ApiResponse }>(
  "campDonor/updateStatus",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await updateCampDonorStatusFns(id, data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// CHANGED
export const updateCampDonorUnitsThunk = createAsyncThunk<ApiResponse, { id: string; unitsDonated: number }, { rejectValue: ApiResponse }>(
  "campDonor/updateUnits",
  async ({ id, unitsDonated }, { rejectWithValue }) => {
    const response = await updateCampDonorUnitsFns(id, unitsDonated)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const removeCampDonorThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "campDonor/remove",
  async (id, { rejectWithValue }) => {
    const response = await removeCampDonorFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const campDonorSlice = createSlice({
  name: "campDonor",
  initialState,
  reducers: {
    setCampDonorCamp: (state, action: PayloadAction<string>) => {
      state.selectedCampId = action.payload
    },
    setCampDonorSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload
    },
    setCampDonorGroup: (state, action: PayloadAction<string>) => {
      state.group = action.payload
    },
    setCampDonorFilter: (state, action: PayloadAction<CampDonorFilter>) => {
      state.filter = action.payload
    },
    setCampDonorTypeFilter: (state, action: PayloadAction<CampDonorTypeFilter>) => {
      state.typeFilter = action.payload
    },

    // outsider form
    openCampOutsider: (state) => {
      state.outsiderForm = emptyCampOutsider
      state.outsiderErrors = {}
      state.outsiderOpen = true
    },
    setCampOutsiderField: (state, action: PayloadAction<{ name: keyof CampOutsiderValues; value: string }>) => {
      state.outsiderForm[action.payload.name] = action.payload.value
      state.outsiderErrors[action.payload.name] = undefined
    },
    setCampOutsiderErrors: (state, action: PayloadAction<CampOutsiderErrors>) => {
      state.outsiderErrors = action.payload
    },

    // invite
    openCampInvite: (state) => {
      state.inviteGroup = ALL_GROUPS
      state.eligible = []
      state.selectedDonorIds = []
      state.inviteOpen = true
    },
    setCampInviteGroup: (state, action: PayloadAction<string>) => {
      state.inviteGroup = action.payload
      state.selectedDonorIds = []
    },
    toggleCampInviteDonor: (state, action: PayloadAction<string>) => {
      const id = action.payload
      state.selectedDonorIds = state.selectedDonorIds.includes(id)
        ? state.selectedDonorIds.filter((item) => item !== id)
        : [...state.selectedDonorIds, id]
    },

    // mark status
    openCampMark: (state, action: PayloadAction<CampDonorRow>) => {
      state.markTarget = action.payload
      state.markStatus = action.payload.status === "attended" ? "donated" : "attended"
      state.markUnits = "1"
      state.markReason = ""
      state.modalError = ""
    },
    setCampMarkStatus: (state, action: PayloadAction<CampMarkStatus>) => {
      state.markStatus = action.payload
      state.modalError = ""
    },
    setCampMarkUnits: (state, action: PayloadAction<string>) => {
      state.markUnits = action.payload
      state.modalError = ""
    },
    setCampMarkReason: (state, action: PayloadAction<string>) => {
      state.markReason = action.payload
      state.modalError = ""
    },
    setCampDonorModalError: (state, action: PayloadAction<string>) => {
      state.modalError = action.payload
    },

    closeCampDonorModals: (state) => {
      state.outsiderOpen = false
      state.inviteOpen = false
      state.markTarget = null
      state.modalError = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // list
      .addCase(getCampDonorsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getCampDonorsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.rows = (action.payload.data as { donors: CampDonorRow[] }).donors
      })
      .addCase(getCampDonorsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load donors."
      })

      // eligible list for the invite modal
      .addCase(getCampEligibleDonorsThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getCampEligibleDonorsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.eligible = (action.payload.data as { donors: CampEligibleDonor[] }).donors
      })
      .addCase(getCampEligibleDonorsThunk.rejected, (state) => {
        state.isLoading = false
        state.eligible = []
      })

      // outsider
      .addCase(addCampOutsiderThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(addCampOutsiderThunk.fulfilled, (state) => {
        state.isLoading = false
        state.outsiderOpen = false
      })
      .addCase(addCampOutsiderThunk.rejected, (state) => {
        state.isLoading = false // form stays open
      })

      // invite
      .addCase(inviteCampDonorsThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(inviteCampDonorsThunk.fulfilled, (state) => {
        state.isLoading = false
        state.inviteOpen = false
      })
      .addCase(inviteCampDonorsThunk.rejected, (state) => {
        state.isLoading = false
      })

      // status
      .addCase(updateCampDonorStatusThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(updateCampDonorStatusThunk.fulfilled, (state) => {
        state.isLoading = false
        state.markTarget = null
      })
      .addCase(updateCampDonorStatusThunk.rejected, (state, action) => {
        state.isLoading = false
        state.modalError = action.payload?.message ?? "Could not update the status."
      })

      // remove
      .addCase(removeCampDonorThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(removeCampDonorThunk.fulfilled, (state) => {
        state.isLoading = false
      })
      .addCase(removeCampDonorThunk.rejected, (state) => {
        state.isLoading = false
      })
  },
})

export const {
  setCampDonorCamp,
  setCampDonorSearch,
  setCampDonorGroup,
  setCampDonorFilter,
  setCampDonorTypeFilter,
  openCampOutsider,
  setCampOutsiderField,
  setCampOutsiderErrors,
  openCampInvite,
  setCampInviteGroup,
  toggleCampInviteDonor,
  openCampMark,
  setCampMarkStatus,
  setCampMarkUnits,
  setCampMarkReason,
  setCampDonorModalError,
  closeCampDonorModals,
} = campDonorSlice.actions
export default campDonorSlice.reducer
