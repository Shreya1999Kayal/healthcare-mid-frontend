import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  addFavoriteFns,
  getMyFavoritesFns,
  getSavedFavoriteIdsFns,
  removeFavoriteFns,
} from "../../services/api/api-function/patient.function"
import {
  getFavoritesFromResponse,
  getSavedIdFromResponse,
  getSavedIdsFromResponse,
} from "../../services/helper/patientHelper/patientCare.helper"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientFavoriteState } from "../../types/interface/patientInterface/PatientFavorite.interface"
import type { PatientAddFavoriteRequest, PatientFavoriteFilter } from "../../types/type/patientType/PatientCare.type"

// CHANGED: new file, patient Saved (same pattern as patientPrescription.slice)

const initialState: PatientFavoriteState = {
  favorites: [],
  savedIds: [],
  favoriteFilter: "all",
  isLoading: false,
  error: null,
  savingItemId: "",
}

// ================= THUNKS =================

export const getMyFavoritesThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientFavorite/getMyFavorites",
  async (_, { rejectWithValue }) => {
    const response = await getMyFavoritesFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getSavedFavoriteIdsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientFavorite/getSavedIds",
  async (_, { rejectWithValue }) => {
    const response = await getSavedFavoriteIdsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const addFavoriteThunk = createAsyncThunk<ApiResponse, PatientAddFavoriteRequest, { rejectValue: ApiResponse }>(
  "patientFavorite/add",
  async (data, { rejectWithValue }) => {
    const response = await addFavoriteFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// arg = { id: Favorite _id, itemId: for the heart loading }
export const removeFavoriteThunk = createAsyncThunk<ApiResponse, { id: string; itemId: string }, { rejectValue: ApiResponse }>(
  "patientFavorite/remove",
  async ({ id }, { rejectWithValue }) => {
    const response = await removeFavoriteFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientFavoriteSlice = createSlice({
  name: "patientFavorite",
  initialState,
  reducers: {
    setFavoriteFilter: (state, action: PayloadAction<PatientFavoriteFilter>) => {
      state.favoriteFilter = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- list ----------
      .addCase(getMyFavoritesThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getMyFavoritesThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.favorites = getFavoritesFromResponse(action.payload)
      })
      .addCase(getMyFavoritesThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load saved items."
      })

      // ---------- ids ----------
      .addCase(getSavedFavoriteIdsThunk.fulfilled, (state, action) => {
        state.savedIds = getSavedIdsFromResponse(action.payload)
      })

      // ---------- add ----------
      .addCase(addFavoriteThunk.pending, (state, action) => {
        state.savingItemId = action.meta.arg.itemId
      })
      .addCase(addFavoriteThunk.fulfilled, (state, action) => {
        state.savingItemId = ""
        state.savedIds.push(getSavedIdFromResponse(action.payload))
      })
      .addCase(addFavoriteThunk.rejected, (state) => {
        state.savingItemId = ""
      })

      // ---------- remove ----------
      .addCase(removeFavoriteThunk.pending, (state, action) => {
        state.savingItemId = action.meta.arg.itemId
      })
      .addCase(removeFavoriteThunk.fulfilled, (state, action) => {
        const removedId = action.meta.arg.id
        state.savingItemId = ""
        state.savedIds = state.savedIds.filter((item) => item.id !== removedId)
        state.favorites = state.favorites.filter((item) => item.id !== removedId)
      })
      .addCase(removeFavoriteThunk.rejected, (state) => {
        state.savingItemId = ""
      })
  },
})

export const { setFavoriteFilter } = patientFavoriteSlice.actions

export default patientFavoriteSlice.reducer
