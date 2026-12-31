import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  adminDoctorChambersFns,
  adminDoctorDetailsFns,
  adminDoctorScheduleFns,
  adminDoctorSectionFns, // CHANGED
} from "../../api/api-function/adminDoctorapi.function"
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminDoctorDetailsState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type {
  AdminDoctorActivityStats,
  AdminDoctorDetails,
  AdminDoctorSectionRequest,
} from "../../types/type/adminType/AdminManagement.type" // CHANGED
import type { DoctorApiAppointment } from "../../types/type/doctorType/DoctorAppointments.type" // CHANGED
import type { ConsultationItem, PastConsultation } from "../../types/type/doctorType/DoctorConsultations.type" // CHANGED
import type { DoctorFollowUp } from "../../types/type/doctorType/DoctorFollowUps.type" // CHANGED
import type { DoctorPatientRow } from "../../types/type/doctorType/DoctorPatients.type" // CHANGED
import type { DoctorPrescription } from "../../types/type/doctorType/DoctorPrescriptions.type" // CHANGED
import type { DoctorQueueResponse } from "../../types/type/doctorType/DoctorQueue.type" // CHANGED
import type { DoctorReview } from "../../types/type/doctorType/DoctorReviews.type" // CHANGED
import type { DoctorChamber } from "../../types/type/doctorType/DoctorChambers.type"
import type { ChamberSchedule, DoctorLeave, SpecialSchedule } from "../../types/type/doctorType/DoctorSchedule.type"

// CHANGED: new file, same idea as adminHospitalDetails.slice (read-only for now)
const initialState: AdminDoctorDetailsState = {
  isLoading: false,
  isError: null,
  details: null,
  chambers: [],
  selectedChamberId: "",
  scheduleLoading: false,
  schedule: null,
  leaves: [],
  specials: [],
  // CHANGED: starts as "loading", so "No ... yet" never shows before the API replies
  sectionStatus: {
    stats: "loading",
    reviews: "loading",
    appointments: "loading",
    queue: "loading",
    "consultations/today": "loading",
    "consultations/past": "loading",
    patients: "loading",
    prescriptions: "loading",
    "follow-ups": "loading",
  },
  sectionError: "",
  stats: null,
  reviews: [],
  appointments: [],
  queue: [],
  avgMinutes: 0,
  todayConsultations: [],
  pastConsultations: [],
  patients: [],
  prescriptions: [],
  followUps: [],
}

// ================= THUNKS =================
export const getAdminDoctorDetailsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminDoctorDetails/details",
  async (userId, { rejectWithValue }) => {
    const response = await adminDoctorDetailsFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getAdminDoctorChambersThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminDoctorDetails/chambers",
  async (userId, { rejectWithValue }) => {
    const response = await adminDoctorChambersFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getAdminDoctorScheduleThunk = createAsyncThunk<
  ApiResponse,
  { userId: string; chamberId: string },
  { rejectValue: ApiResponse }
>("adminDoctorDetails/schedule", async (params, { rejectWithValue }) => {
  const response = await adminDoctorScheduleFns(params)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// CHANGED: loads one section (appointments, queue, stats ...)
export const getAdminDoctorSectionThunk = createAsyncThunk<
  ApiResponse,
  AdminDoctorSectionRequest,
  { rejectValue: ApiResponse }
>("adminDoctorDetails/section", async (params, { rejectWithValue }) => {
  const response = await adminDoctorSectionFns(params)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= SLICE =================
const adminDoctorDetailsSlice = createSlice({
  name: "adminDoctorDetails",
  initialState,
  reducers: {
    // Schedule tab chamber dropdown
    selectChamber: (state, action) => {
      state.selectedChamberId = action.payload
    },
    // leaving the page -> empty, so another doctor doesn't show old data
    clearAdminDoctorDetails: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // overview
      .addCase(getAdminDoctorDetailsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminDoctorDetailsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.details = (action.payload.data as { doctor: AdminDoctorDetails }).doctor
      })
      .addCase(getAdminDoctorDetailsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the doctor."
      })

      // chambers
      .addCase(getAdminDoctorChambersThunk.fulfilled, (state, action) => {
        state.chambers = (action.payload.data as { chambers: DoctorChamber[] }).chambers
      })

      // schedule of one chamber
      .addCase(getAdminDoctorScheduleThunk.pending, (state) => {
        state.scheduleLoading = true
      })
      .addCase(getAdminDoctorScheduleThunk.fulfilled, (state, action) => {
        const data = action.payload.data as {
          schedule: ChamberSchedule | null
          leaves: DoctorLeave[]
          specials: SpecialSchedule[]
        }
        state.scheduleLoading = false
        state.schedule = data.schedule
        state.leaves = data.leaves
        state.specials = data.specials
      })
      .addCase(getAdminDoctorScheduleThunk.rejected, (state) => {
        state.scheduleLoading = false
        state.schedule = null
        state.leaves = []
        state.specials = []
      })

      // CHANGED: new sections. action.meta.arg = what we sent to the thunk
      .addCase(getAdminDoctorSectionThunk.pending, (state, action) => {
        state.sectionStatus[action.meta.arg.section] = "loading"
      })
      .addCase(getAdminDoctorSectionThunk.fulfilled, (state, action) => {
        const section = action.meta.arg.section
        const data = action.payload.data
        state.sectionStatus[section] = "done"

        if (section === "stats") {
          state.stats = (data as { stats: AdminDoctorActivityStats }).stats
        } else if (section === "reviews") {
          state.reviews = (data as { reviews: DoctorReview[] }).reviews
        } else if (section === "appointments") {
          state.appointments = (data as { appointments: DoctorApiAppointment[] }).appointments
        } else if (section === "queue") {
          state.queue = (data as DoctorQueueResponse).queue
          state.avgMinutes = (data as DoctorQueueResponse).avgMinutes
        } else if (section === "consultations/today") {
          state.todayConsultations = (data as { patients: ConsultationItem[] }).patients
        } else if (section === "consultations/past") {
          state.pastConsultations = (data as { consultations: PastConsultation[] }).consultations
        } else if (section === "patients") {
          state.patients = (data as { patients: DoctorPatientRow[] }).patients
        } else if (section === "prescriptions") {
          state.prescriptions = (data as { prescriptions: DoctorPrescription[] }).prescriptions
        } else if (section === "follow-ups") {
          state.followUps = (data as { followUps: DoctorFollowUp[] }).followUps
        }
      })
      .addCase(getAdminDoctorSectionThunk.rejected, (state, action) => {
        state.sectionStatus[action.meta.arg.section] = "error"
        state.sectionError = action.payload?.message ?? "Could not load this section."
      })
  },
})

export const { selectChamber, clearAdminDoctorDetails } = adminDoctorDetailsSlice.actions

export default adminDoctorDetailsSlice.reducer
