import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  getBloodInventoryFns,
  updateBloodUnitsFns,
  updateLowStockLimitFns,
} from "../../services/api/api-function/bloodBank.function"
import {
  emptyBloodStock,
  getBloodInventoryFromResponse,
} from "../../services/helper/blood/bloodBankHelper/bloodBankInventory.helper"
import { DEFAULT_LOW_STOCK_LIMIT } from "../../constants/blood/bloodBankConstants/bloodBankInventory.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { BloodInventoryState } from "../../types/interface/blood/bloodBankInterface/BloodBankInventory.interface"
import type { BloodGroup } from "../../types/type/public/Blood.type"

// CHANGED: real inventory replaces the mock bloodBankStock (all groups start at 0)
const initialState: BloodInventoryState = {
  stock: emptyBloodStock(),
  lowStockLimit: DEFAULT_LOW_STOCK_LIMIT,
  isLoaded: false,
  isLoading: false,
  isError: null,
}

export const getBloodInventoryThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "bloodInventory/get",
  async (_, { rejectWithValue }) => {
    // not using try catch here, errors are already handled in bloodBank.function.ts
    const response = await getBloodInventoryFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateBloodUnitsThunk = createAsyncThunk<
  ApiResponse,
  { group: BloodGroup; totalUnits: number },
  { rejectValue: ApiResponse }
>("bloodInventory/updateUnits", async (data, { rejectWithValue }) => {
  const response = await updateBloodUnitsFns(data)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

export const updateLowStockLimitThunk = createAsyncThunk<ApiResponse, number, { rejectValue: ApiResponse }>(
  "bloodInventory/updateLowStockLimit",
  async (lowStockLimit, { rejectWithValue }) => {
    const response = await updateLowStockLimitFns({ lowStockLimit })
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const bloodInventorySlice = createSlice({
  name: "bloodInventory",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // get inventory
      .addCase(getBloodInventoryThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getBloodInventoryThunk.fulfilled, (state, action) => {
        const { stock, lowStockLimit } = getBloodInventoryFromResponse(action.payload)
        state.isLoading = false
        state.isLoaded = true
        state.stock = stock
        state.lowStockLimit = lowStockLimit
      })
      .addCase(getBloodInventoryThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the inventory."
      })

      // update units -> backend sends the full inventory back
      .addCase(updateBloodUnitsThunk.fulfilled, (state, action) => {
        const { stock, lowStockLimit } = getBloodInventoryFromResponse(action.payload)
        state.stock = stock
        state.lowStockLimit = lowStockLimit
      })

      // update low stock limit
      .addCase(updateLowStockLimitThunk.fulfilled, (state, action) => {
        const { stock, lowStockLimit } = getBloodInventoryFromResponse(action.payload)
        state.stock = stock
        state.lowStockLimit = lowStockLimit
      })
  },
})

export default bloodInventorySlice.reducer
