import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { ConfirmPayload, ConfirmState } from "../../types/interface/confirm.interface"

const initialState: ConfirmState = {
  isOpen: false,
  message: "",
  confirmText: "",
  isDanger: true,
}

const confirmSlice = createSlice({
  name: "confirm",
  initialState,
  reducers: {
    openConfirm: (state, action: PayloadAction<ConfirmPayload>) => {
      state.isOpen = true
      state.message = action.payload.message
      state.confirmText = action.payload.confirmText
      state.isDanger = action.payload.isDanger
    },
    closeConfirm: (state) => {
      state.isOpen = false
    },
  },
})

export const { openConfirm, closeConfirm } = confirmSlice.actions

export default confirmSlice.reducer
