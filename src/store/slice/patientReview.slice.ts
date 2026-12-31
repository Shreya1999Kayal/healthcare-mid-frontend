import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit"
import {
  createReviewFns,
  deleteReviewFns,
  getMyReviewsFns,
  getReviewAppointmentsFns,
} from "../../api/api-function/patient.function"
import {
  getReviewAppointmentsFromResponse,
  getReviewFromResponse,
  getReviewsFromResponse,
  getReviewSourceId, // CHANGED
} from "../../services/helper/patientHelper/patientCare.helper"
import { emptyReviewFormValues } from "../../constants/patientConstants/patientCare.constants"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { PatientReviewState } from "../../types/interface/patientInterface/PatientReview.interface"
import type {
  PatientReviewFormErrors,
  PatientReviewFormField,
  PatientReviewFormValues,
  PatientReviewTab,
  PatientReviewApiTarget, // CHANGED
} from "../../types/type/patientType/PatientCare.type"

// CHANGED: new file, patient Reviews (same pattern as patientFollowUp.slice)

const initialState: PatientReviewState = {
  reviews: [],
  appointments: [],
  isLoading: false,
  isSaving: false,
  deletingId: "",
  error: null,
  message: "",
  tab: "write",
  form: emptyReviewFormValues,
  formErrors: {},
  target: "doctor", // CHANGED
}

// ================= THUNKS =================

export const getReviewAppointmentsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientReview/getReviewAppointments",
  async (_, { rejectWithValue }) => {
    const response = await getReviewAppointmentsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getMyReviewsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "patientReview/getMyReviews",
  async (_, { rejectWithValue }) => {
    const response = await getMyReviewsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createReviewThunk = createAsyncThunk<ApiResponse, PatientReviewFormValues, { rejectValue: ApiResponse }>(
  "patientReview/createReview",
  async (values, { rejectWithValue }) => {
    const response = await createReviewFns({ ...values, comment: values.comment.trim() })
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// arg = review _id
export const deleteReviewThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "patientReview/deleteReview",
  async (id, { rejectWithValue, dispatch }) => {
    const response = await deleteReviewFns(id)
    if (response.success) {
      dispatch(getReviewAppointmentsThunk()) // appointment can be reviewed again
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const patientReviewSlice = createSlice({
  name: "patientReview",
  initialState,
  reducers: {
    setReviewTab: (state, action: PayloadAction<PatientReviewTab>) => {
      state.tab = action.payload
    },
    // CHANGED: Doctor / Hospital pill
    setReviewTarget: (state, action: PayloadAction<PatientReviewApiTarget>) => {
      state.target = action.payload
    },
    // CHANGED: payload id = appointmentId, or bloodRequestId for blood bank
    // CHANGED: isBlood = the item came from a delivered blood request (blood bank or hospital)
    openReviewForm: (
      state,
      action: PayloadAction<{ appointmentId: string; targetType: PatientReviewApiTarget; isBlood: boolean }>,
    ) => {
      const isBlood = action.payload.isBlood
      const isDonor = action.payload.targetType === "donor"
      state.form = {
        ...emptyReviewFormValues,
        appointmentId: isBlood || isDonor ? "" : action.payload.appointmentId,
        bloodRequestId: isBlood ? action.payload.appointmentId : "",
        donorBloodTargetId: isDonor ? action.payload.appointmentId : "",
        targetType: action.payload.targetType,
      }
      state.formErrors = {}
      state.message = ""
      state.error = null
    },
    closeReviewForm: (state) => {
      state.form = emptyReviewFormValues
      state.formErrors = {}
    },
    setReviewField: (state, action: PayloadAction<PatientReviewFormField>) => {
      const { name, value } = action.payload
      if (name === "rating") {
        state.form.rating = Number(value)
      } else {
        state.form.comment = String(value)
      }
      state.formErrors[name] = "" // clear that field's error
    },
    setReviewErrors: (state, action: PayloadAction<PatientReviewFormErrors>) => {
      state.formErrors = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- eligible appointments ----------
      .addCase(getReviewAppointmentsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getReviewAppointmentsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.appointments = getReviewAppointmentsFromResponse(action.payload)
      })
      .addCase(getReviewAppointmentsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load appointments."
      })

      // ---------- my reviews ----------
      .addCase(getMyReviewsThunk.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getMyReviewsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.reviews = getReviewsFromResponse(action.payload)
      })
      .addCase(getMyReviewsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload?.message ?? "Could not load reviews."
      })

      // ---------- create ----------
      .addCase(createReviewThunk.pending, (state) => {
        state.isSaving = true
        state.error = null
      })
      .addCase(createReviewThunk.fulfilled, (state, action) => {
        state.isSaving = false
        const review = getReviewFromResponse(action.payload)
        state.reviews.unshift(review) // newest on top
        // CHANGED: remove that item by type + its source id (works for blood bank too)
        state.appointments = state.appointments.filter(
          (item) => !(item.targetType === review.targetType && getReviewSourceId(item) === getReviewSourceId(review)),
        )
        state.form = emptyReviewFormValues
        state.tab = "my"
        state.message = action.payload.message // "Review submitted. It will show after admin approval."
      })
      .addCase(createReviewThunk.rejected, (state, action) => {
        state.isSaving = false
        state.error = action.payload?.message ?? "Could not submit the review."
      })

      // ---------- delete ----------
      .addCase(deleteReviewThunk.pending, (state, action) => {
        state.deletingId = action.meta.arg
        state.error = null
        state.message = ""
      })
      .addCase(deleteReviewThunk.fulfilled, (state, action) => {
        state.deletingId = ""
        state.reviews = state.reviews.filter((item) => item._id !== action.meta.arg)
        state.message = action.payload.message
      })
      .addCase(deleteReviewThunk.rejected, (state, action) => {
        state.deletingId = ""
        state.error = action.payload?.message ?? "Could not delete the review."
      })
  },
})

export const { setReviewTab, setReviewTarget /* CHANGED */, openReviewForm, closeReviewForm, setReviewField, setReviewErrors } =
  patientReviewSlice.actions

export default patientReviewSlice.reducer
