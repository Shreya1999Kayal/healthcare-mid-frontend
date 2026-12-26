import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import type { PayloadAction } from "@reduxjs/toolkit" // CHANGED: for the chamber form reducers
import {
  changeDoctorPasswordFns, // CHANGED
  createDoctorChamberFns, // CHANGED
  deleteDoctorChamberFns, // CHANGED
  getChamberHospitalsFns, // CHANGED
  getDoctorChambersFns, // CHANGED
  toggleChamberAvailabilityFns, // CHANGED
  updateDoctorChamberFns, // CHANGED
  deleteDoctorPhotoFns, // CHANGED
  getDoctorApplicationFns,
  getDoctorProfileFns, // CHANGED
  getDoctorSettingsFns, // CHANGED
  resubmitDoctorApplicationFns,
  submitDoctorApplicationFns,
  updateDoctorProfileFns, // CHANGED
  updateDoctorSettingsFns, // CHANGED
  uploadDoctorPhotoFns, // CHANGED
  addDoctorLeaveFns, // CHANGED
  addDoctorSpecialFns, // CHANGED
  getDoctorScheduleFns, // CHANGED
  getDoctorSlotsFns, // CHANGED
  removeDoctorLeaveFns, // CHANGED
  removeDoctorSpecialFns, // CHANGED
  saveDoctorScheduleFns, // CHANGED
} from "../../api/api-function/doctor.function"
import { getApplicationFromResponse, toApplicationFormData } from "../../services/helper/doctorHelper/doctorApplication.helper"
import { getProfileFromResponse, toProfilePhotoFormData } from "../../services/helper/doctorHelper/doctorProfile.helper" // CHANGED
import { getSettingsFromResponse } from "../../services/helper/doctorHelper/doctorSettings.helper" // CHANGED
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { DoctorState } from "../../types/interface/doctorInterface/DoctorApplication.interface"
import type { ApplicationSubmitRequest } from "../../types/type/doctorType/DoctorApplication.type"
import type { ProfileUpdateRequest } from "../../types/type/doctorType/DoctorProfile.type" // CHANGED
import type { ChangePasswordRequest, SettingsUpdateRequest } from "../../types/type/doctorType/DoctorSettings.type" // CHANGED
import type { RootState } from "../../types/type/redux.type"
import { emptyChamberForm } from "../../constants/doctorConstants/doctorChambers.constants" // CHANGED
import {
  getChamberFromResponse,
  getChambersFromResponse,
  getDeletedChamberId,
  getHospitalOptionsFromResponse,
  toChamberForm,
} from "../../services/helper/doctorHelper/doctorChambers.helper" // CHANGED
import type {
  ChamberAvailabilityPayload,
  ChamberFieldPayload,
  ChamberRequest,
  ChamberUpdatePayload,
  DoctorChamber,
} from "../../types/type/doctorType/DoctorChambers.type" // CHANGED

import { ALL_CHAMBERS } from "../../constants/doctorConstants/doctorDashboard.constants" // CHANGED
import { emptyScheduleForm, initialLeaveForm, initialSpecialForm, weekDays } from "../../constants/doctorConstants/doctorSchedule.constants" // CHANGED
import {
  getDeletedScheduleItemId,
  getLeaveFromResponse,
  getSavedScheduleFromResponse,
  getScheduleDataFromResponse,
  getSlotsFromResponse,
  getSpecialFromResponse,
  getTodayIso,
} from "../../services/helper/doctorHelper/doctorSchedule.helper" // CHANGED
import type {
  LeaveFieldPayload,
  LeaveRequest, // CHANGED
  ScheduleFieldPayload,
  ScheduleSavePayload,
  SlotQuery,
  SpecialFieldPayload,
  SpecialRequest,
  WeekDay,
} from "../../types/type/doctorType/DoctorSchedule.type" // CHANGED

const initialState: DoctorState = {
  application: null,
  isLoading: false,
  isError: null,

  // CHANGED: profile
  profile: null,
  isProfileLoading: false,
  isProfileSaving: false,
  isPhotoLoading: false,
  profileError: null,

  // CHANGED: settings
  settings: null,
  isSettingsLoading: false,
  isSettingsSaving: false,
  isPasswordSaving: false,
  settingsError: null,

  // CHANGED: chambers
  chambers: [],
  hospitalOptions: [],
  isChambersLoading: false,
  isChamberSaving: false,
  chamberError: null,
  chamberMessage: "",
  isChamberFormOpen: false,
  editingChamberId: null,
  chamberForm: emptyChamberForm,

  // CHANGED: schedule and slots
  scheduleChamberId: "",
  schedule: null,
  leaves: [],
  specials: [],
  slotPreview: null,
  previewDate: getTodayIso(),
  scheduleForm: emptyScheduleForm,
  leaveForm: initialLeaveForm,
  specialForm: initialSpecialForm,
  isScheduleLoading: false,
  isScheduleSaving: false,
  isSlotsLoading: false,
  scheduleError: null,
  scheduleMessage: "",
}

export const getDoctorApplicationThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctor/getApplication",
  async (_, { rejectWithValue }) => {
    // not using try catch here, errors are already handled in doctor.function.ts
    const response = await getDoctorApplicationFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const submitDoctorApplicationThunk = createAsyncThunk<
  ApiResponse,
  ApplicationSubmitRequest,
  { state: RootState; rejectValue: ApiResponse }
>("doctor/submitApplication", async ({ details, documents }, { getState, rejectWithValue }) => {
  const payload = toApplicationFormData(details, documents) // form fields + PDFs

  // rejected -> PUT (send again), otherwise POST (first time)
  const status = getState().doctor.application?.status
  const response =
    status === "rejected" ? await resubmitDoctorApplicationFns(payload) : await submitDoctorApplicationFns(payload)

  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= PROFILE THUNKS ================= // CHANGED

export const getDoctorProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctor/getProfile",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorProfileFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateDoctorProfileThunk = createAsyncThunk<ApiResponse, ProfileUpdateRequest, { rejectValue: ApiResponse }>(
  "doctor/updateProfile",
  async (data, { rejectWithValue }) => {
    const response = await updateDoctorProfileFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const uploadDoctorPhotoThunk = createAsyncThunk<ApiResponse, File, { rejectValue: ApiResponse }>(
  "doctor/uploadPhoto",
  async (file, { rejectWithValue }) => {
    const response = await uploadDoctorPhotoFns(toProfilePhotoFormData(file))
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteDoctorPhotoThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctor/deletePhoto",
  async (_, { rejectWithValue }) => {
    const response = await deleteDoctorPhotoFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SETTINGS THUNKS ================= // CHANGED

export const getDoctorSettingsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctor/getSettings",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorSettingsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateDoctorSettingsThunk = createAsyncThunk<ApiResponse, SettingsUpdateRequest, { rejectValue: ApiResponse }>(
  "doctor/updateSettings",
  async (data, { rejectWithValue }) => {
    const response = await updateDoctorSettingsFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const changeDoctorPasswordThunk = createAsyncThunk<ApiResponse, ChangePasswordRequest, { rejectValue: ApiResponse }>(
  "doctor/changePassword",
  async (data, { rejectWithValue }) => {
    const response = await changeDoctorPasswordFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)


// ================= CHAMBERS ================= // CHANGED

export const getDoctorChambersThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctor/getChambers",
  async (_, { rejectWithValue }) => {
    const response = await getDoctorChambersFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getChamberHospitalsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "doctor/getChamberHospitals",
  async (_, { rejectWithValue }) => {
    const response = await getChamberHospitalsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const createDoctorChamberThunk = createAsyncThunk<ApiResponse, ChamberRequest, { rejectValue: ApiResponse }>(
  "doctor/createChamber",
  async (data, { rejectWithValue }) => {
    const response = await createDoctorChamberFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateDoctorChamberThunk = createAsyncThunk<ApiResponse, ChamberUpdatePayload, { rejectValue: ApiResponse }>(
  "doctor/updateChamber",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await updateDoctorChamberFns(id, data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const toggleChamberAvailabilityThunk = createAsyncThunk<
  ApiResponse,
  ChamberAvailabilityPayload,
  { rejectValue: ApiResponse }
>("doctor/toggleChamberAvailability", async ({ id, available }, { rejectWithValue }) => {
  const response = await toggleChamberAvailabilityFns(id, available)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

export const deleteDoctorChamberThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctor/deleteChamber",
  async (id, { rejectWithValue }) => {
    const response = await deleteDoctorChamberFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SCHEDULE AND SLOTS ================= // CHANGED

export const getDoctorScheduleThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctor/getSchedule",
  async (chamberId, { rejectWithValue }) => {
    const response = await getDoctorScheduleFns(chamberId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const saveDoctorScheduleThunk = createAsyncThunk<ApiResponse, ScheduleSavePayload, { rejectValue: ApiResponse }>(
  "doctor/saveSchedule",
  async ({ chamberId, data }, { rejectWithValue }) => {
    const response = await saveDoctorScheduleFns(chamberId, data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const getDoctorSlotsThunk = createAsyncThunk<ApiResponse, SlotQuery, { rejectValue: ApiResponse }>(
  "doctor/getSlots",
  async ({ chamberId, date }, { rejectWithValue }) => {
    const response = await getDoctorSlotsFns(chamberId, date)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const addDoctorLeaveThunk = createAsyncThunk<ApiResponse, LeaveRequest, { rejectValue: ApiResponse }>( // CHANGED: type only
  "doctor/addLeave",
  async (data, { rejectWithValue }) => {
    const response = await addDoctorLeaveFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const removeDoctorLeaveThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctor/removeLeave",
  async (id, { rejectWithValue }) => {
    const response = await removeDoctorLeaveFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const addDoctorSpecialThunk = createAsyncThunk<ApiResponse, SpecialRequest, { rejectValue: ApiResponse }>(
  "doctor/addSpecial",
  async (data, { rejectWithValue }) => {
    const response = await addDoctorSpecialFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const removeDoctorSpecialThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "doctor/removeSpecial",
  async (id, { rejectWithValue }) => {
    const response = await removeDoctorSpecialFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const doctorSlice = createSlice({
  name: "doctor",
  initialState,
  // CHANGED: chamber form lives in Redux (no useState in the page)
  reducers: {
    // null = Add, chamber = Edit
    openChamberForm: (state, action: PayloadAction<DoctorChamber | null>) => {
      state.isChamberFormOpen = true
      state.editingChamberId = action.payload ? action.payload.id : null
      state.chamberForm = action.payload ? toChamberForm(action.payload) : emptyChamberForm
      state.chamberError = null
      state.chamberMessage = ""
    },
    closeChamberForm: (state) => {
      state.isChamberFormOpen = false
      state.editingChamberId = null
      state.chamberForm = emptyChamberForm
      state.chamberError = null
    },
    setChamberField: (state, action: PayloadAction<ChamberFieldPayload>) => {
      state.chamberForm = { ...state.chamberForm, [action.payload.name]: action.payload.value }
    },
    setChamberError: (state, action: PayloadAction<string | null>) => {
      state.chamberError = action.payload
    },
    // CHANGED: new chamber picked -> empty forms, leave form defaults to that chamber
    resetScheduleForms: (state, action: PayloadAction<string>) => {
      state.scheduleChamberId = action.payload
      state.scheduleForm = emptyScheduleForm
      state.leaveForm = { ...initialLeaveForm, chamberId: action.payload }
      state.specialForm = initialSpecialForm
      state.scheduleError = null
      state.scheduleMessage = ""
    },
    // keeps the days in week order
    toggleScheduleDay: (state, action: PayloadAction<WeekDay>) => {
      const day = action.payload
      const days = state.scheduleForm.days
      state.scheduleForm.days = weekDays.filter((item) => (item === day ? !days.includes(day) : days.includes(item)))
    },
    setScheduleField: (state, action: PayloadAction<ScheduleFieldPayload>) => {
      state.scheduleForm = { ...state.scheduleForm, [action.payload.name]: action.payload.value }
    },
    setLeaveField: (state, action: PayloadAction<LeaveFieldPayload>) => {
      state.leaveForm = { ...state.leaveForm, [action.payload.name]: action.payload.value }
    },
    setSpecialField: (state, action: PayloadAction<SpecialFieldPayload>) => {
      state.specialForm = { ...state.specialForm, [action.payload.name]: action.payload.value }
    },
    setPreviewDate: (state, action: PayloadAction<string>) => {
      state.previewDate = action.payload
    },
    setScheduleError: (state, action: PayloadAction<string | null>) => {
      state.scheduleError = action.payload
      state.scheduleMessage = ""
    },
  },
  extraReducers: (builder) => {
    builder
      // get application
      .addCase(getDoctorApplicationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getDoctorApplicationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.application = getApplicationFromResponse(action.payload)
      })
      .addCase(getDoctorApplicationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load your application."
      })

      // submit / resubmit application
      .addCase(submitDoctorApplicationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(submitDoctorApplicationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.application = getApplicationFromResponse(action.payload) // now pending
      })
      .addCase(submitDoctorApplicationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not send the application."
      })

      // CHANGED: get profile
      .addCase(getDoctorProfileThunk.pending, (state) => {
        state.isProfileLoading = true
        state.profileError = null
      })
      .addCase(getDoctorProfileThunk.fulfilled, (state, action) => {
        state.isProfileLoading = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(getDoctorProfileThunk.rejected, (state, action) => {
        state.isProfileLoading = false
        state.profileError = action.payload?.message ?? "Could not load your profile."
      })

      // CHANGED: update profile
      .addCase(updateDoctorProfileThunk.pending, (state) => {
        state.isProfileSaving = true
        state.profileError = null
      })
      .addCase(updateDoctorProfileThunk.fulfilled, (state, action) => {
        state.isProfileSaving = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(updateDoctorProfileThunk.rejected, (state, action) => {
        state.isProfileSaving = false
        state.profileError = action.payload?.message ?? "Could not save your profile."
      })

      // CHANGED: upload photo
      .addCase(uploadDoctorPhotoThunk.pending, (state) => {
        state.isPhotoLoading = true
        state.profileError = null
      })
      .addCase(uploadDoctorPhotoThunk.fulfilled, (state, action) => {
        state.isPhotoLoading = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(uploadDoctorPhotoThunk.rejected, (state, action) => {
        state.isPhotoLoading = false
        state.profileError = action.payload?.message ?? "Could not upload the photo."
      })

      // CHANGED: delete photo
      .addCase(deleteDoctorPhotoThunk.pending, (state) => {
        state.isPhotoLoading = true
        state.profileError = null
      })
      .addCase(deleteDoctorPhotoThunk.fulfilled, (state, action) => {
        state.isPhotoLoading = false
        state.profile = getProfileFromResponse(action.payload)
      })
      .addCase(deleteDoctorPhotoThunk.rejected, (state, action) => {
        state.isPhotoLoading = false
        state.profileError = action.payload?.message ?? "Could not delete the photo."
      })

      // CHANGED: get settings
      .addCase(getDoctorSettingsThunk.pending, (state) => {
        state.isSettingsLoading = true
        state.settingsError = null
      })
      .addCase(getDoctorSettingsThunk.fulfilled, (state, action) => {
        state.isSettingsLoading = false
        state.settings = getSettingsFromResponse(action.payload)
      })
      .addCase(getDoctorSettingsThunk.rejected, (state, action) => {
        state.isSettingsLoading = false
        state.settingsError = action.payload?.message ?? "Could not load your settings."
      })

      // CHANGED: update settings
      .addCase(updateDoctorSettingsThunk.pending, (state) => {
        state.isSettingsSaving = true
        state.settingsError = null
      })
      .addCase(updateDoctorSettingsThunk.fulfilled, (state, action) => {
        state.isSettingsSaving = false
        state.settings = getSettingsFromResponse(action.payload)
      })
      .addCase(updateDoctorSettingsThunk.rejected, (state, action) => {
        state.isSettingsSaving = false
        state.settingsError = action.payload?.message ?? "Could not save your settings."
      })

      // CHANGED: change password (settings data is not touched)
      .addCase(changeDoctorPasswordThunk.pending, (state) => {
        state.isPasswordSaving = true
        state.settingsError = null
      })
      .addCase(changeDoctorPasswordThunk.fulfilled, (state) => {
        state.isPasswordSaving = false
      })
      .addCase(changeDoctorPasswordThunk.rejected, (state, action) => {
        state.isPasswordSaving = false
        state.settingsError = action.payload?.message ?? "Could not change the password."
      })

      // CHANGED: get chambers
      .addCase(getDoctorChambersThunk.pending, (state) => {
        state.isChambersLoading = true
        state.chamberError = null
      })
      .addCase(getDoctorChambersThunk.fulfilled, (state, action) => {
        state.isChambersLoading = false
        state.chambers = getChambersFromResponse(action.payload)
      })
      .addCase(getDoctorChambersThunk.rejected, (state, action) => {
        state.isChambersLoading = false
        state.chamberError = action.payload?.message ?? "Could not load your chambers."
      })

      // CHANGED: hospital dropdown
      .addCase(getChamberHospitalsThunk.fulfilled, (state, action) => {
        state.hospitalOptions = getHospitalOptionsFromResponse(action.payload)
      })
      .addCase(getChamberHospitalsThunk.rejected, (state, action) => {
        state.chamberError = action.payload?.message ?? "Could not load hospitals."
      })

      // CHANGED: add chamber (form closes on success)
      .addCase(createDoctorChamberThunk.pending, (state) => {
        state.isChamberSaving = true
        state.chamberError = null
        state.chamberMessage = ""
      })
      .addCase(createDoctorChamberThunk.fulfilled, (state, action) => {
        state.isChamberSaving = false
        state.chambers.push(getChamberFromResponse(action.payload))
        state.chamberMessage = action.payload.message
        state.isChamberFormOpen = false
        state.editingChamberId = null
        state.chamberForm = emptyChamberForm
      })
      .addCase(createDoctorChamberThunk.rejected, (state, action) => {
        state.isChamberSaving = false
        state.chamberError = action.payload?.message ?? "Could not add the chamber."
      })

      // CHANGED: edit chamber (replace by id, form closes on success)
      .addCase(updateDoctorChamberThunk.pending, (state) => {
        state.isChamberSaving = true
        state.chamberError = null
        state.chamberMessage = ""
      })
      .addCase(updateDoctorChamberThunk.fulfilled, (state, action) => {
        const updated = getChamberFromResponse(action.payload)
        state.isChamberSaving = false
        state.chambers = state.chambers.map((chamber) => (chamber.id === updated.id ? updated : chamber))
        state.chamberMessage = action.payload.message
        state.isChamberFormOpen = false
        state.editingChamberId = null
        state.chamberForm = emptyChamberForm
      })
      .addCase(updateDoctorChamberThunk.rejected, (state, action) => {
        state.isChamberSaving = false
        state.chamberError = action.payload?.message ?? "Could not update the chamber."
      })

      // CHANGED: switch on the card
      .addCase(toggleChamberAvailabilityThunk.pending, (state) => {
        state.isChamberSaving = true
        state.chamberError = null
        state.chamberMessage = ""
      })
      .addCase(toggleChamberAvailabilityThunk.fulfilled, (state, action) => {
        const updated = getChamberFromResponse(action.payload)
        state.isChamberSaving = false
        state.chambers = state.chambers.map((chamber) => (chamber.id === updated.id ? updated : chamber))
        state.chamberMessage = action.payload.message
      })
      .addCase(toggleChamberAvailabilityThunk.rejected, (state, action) => {
        state.isChamberSaving = false
        state.chamberError = action.payload?.message ?? "Could not change bookings."
      })

      // CHANGED: delete chamber (backend sends back the deleted id)
      .addCase(deleteDoctorChamberThunk.pending, (state) => {
        state.isChamberSaving = true
        state.chamberError = null
        state.chamberMessage = ""
      })
      .addCase(deleteDoctorChamberThunk.fulfilled, (state, action) => {
        const deletedId = getDeletedChamberId(action.payload)
        state.isChamberSaving = false
        state.chambers = state.chambers.filter((chamber) => chamber.id !== deletedId)
        state.chamberMessage = action.payload.message
      })
      .addCase(deleteDoctorChamberThunk.rejected, (state, action) => {
        state.isChamberSaving = false
        state.chamberError = action.payload?.message ?? "Could not delete the chamber."
      })

      // CHANGED: get schedule + leaves + specials of one chamber
      .addCase(getDoctorScheduleThunk.pending, (state) => {
        state.isScheduleLoading = true
        state.scheduleError = null
      })
      .addCase(getDoctorScheduleThunk.fulfilled, (state, action) => {
        const data = getScheduleDataFromResponse(action.payload)
        state.isScheduleLoading = false
        state.schedule = data.schedule
        state.leaves = data.leaves
        state.specials = data.specials
        // form shows the saved schedule, or empty when not set yet
        state.scheduleForm = data.schedule
          ? { days: data.schedule.days, start: data.schedule.start, end: data.schedule.end, slotMinutes: data.schedule.slotMinutes }
          : emptyScheduleForm
      })
      .addCase(getDoctorScheduleThunk.rejected, (state, action) => {
        state.isScheduleLoading = false
        state.schedule = null
        state.leaves = []
        state.specials = []
        state.scheduleError = action.payload?.message ?? "Could not load the schedule."
      })

      // CHANGED: save weekly schedule
      .addCase(saveDoctorScheduleThunk.pending, (state) => {
        state.isScheduleSaving = true
        state.scheduleError = null
        state.scheduleMessage = ""
      })
      .addCase(saveDoctorScheduleThunk.fulfilled, (state, action) => {
        state.isScheduleSaving = false
        state.schedule = getSavedScheduleFromResponse(action.payload)
        state.scheduleMessage = action.payload.message
      })
      .addCase(saveDoctorScheduleThunk.rejected, (state, action) => {
        state.isScheduleSaving = false
        state.scheduleError = action.payload?.message ?? "Could not save the schedule."
      })

      // CHANGED: slot preview
      .addCase(getDoctorSlotsThunk.pending, (state) => {
        state.isSlotsLoading = true
      })
      .addCase(getDoctorSlotsThunk.fulfilled, (state, action) => {
        state.isSlotsLoading = false
        state.slotPreview = getSlotsFromResponse(action.payload)
      })
      .addCase(getDoctorSlotsThunk.rejected, (state, action) => {
        state.isSlotsLoading = false
        state.slotPreview = null
        state.scheduleError = action.payload?.message ?? "Could not load the slots."
      })

      // CHANGED: add leave (shown only if it is for this chamber or all chambers)
      .addCase(addDoctorLeaveThunk.pending, (state) => {
        state.isScheduleSaving = true
        state.scheduleError = null
        state.scheduleMessage = ""
      })
      .addCase(addDoctorLeaveThunk.fulfilled, (state, action) => {
        const leave = getLeaveFromResponse(action.payload)
        state.isScheduleSaving = false
        if (leave.chamberId === ALL_CHAMBERS || leave.chamberId === state.scheduleChamberId) {
          state.leaves.push(leave)
          state.leaves.sort((a, b) => (a.from < b.from ? -1 : 1))
        }
        state.leaveForm = { ...initialLeaveForm, chamberId: state.scheduleChamberId }
        state.scheduleMessage = action.payload.message
      })
      .addCase(addDoctorLeaveThunk.rejected, (state, action) => {
        state.isScheduleSaving = false
        state.scheduleError = action.payload?.message ?? "Could not block the dates."
      })

      // CHANGED: remove leave
      .addCase(removeDoctorLeaveThunk.pending, (state) => {
        state.isScheduleSaving = true
        state.scheduleError = null
        state.scheduleMessage = ""
      })
      .addCase(removeDoctorLeaveThunk.fulfilled, (state, action) => {
        const deletedId = getDeletedScheduleItemId(action.payload)
        state.isScheduleSaving = false
        state.leaves = state.leaves.filter((leave) => leave.id !== deletedId)
        state.scheduleMessage = action.payload.message
      })
      .addCase(removeDoctorLeaveThunk.rejected, (state, action) => {
        state.isScheduleSaving = false
        state.scheduleError = action.payload?.message ?? "Could not remove the leave."
      })

      // CHANGED: add special day
      .addCase(addDoctorSpecialThunk.pending, (state) => {
        state.isScheduleSaving = true
        state.scheduleError = null
        state.scheduleMessage = ""
      })
      .addCase(addDoctorSpecialThunk.fulfilled, (state, action) => {
        state.isScheduleSaving = false
        state.specials.push(getSpecialFromResponse(action.payload))
        state.specials.sort((a, b) => (a.date < b.date ? -1 : 1))
        state.specialForm = initialSpecialForm
        state.scheduleMessage = action.payload.message
      })
      .addCase(addDoctorSpecialThunk.rejected, (state, action) => {
        state.isScheduleSaving = false
        state.scheduleError = action.payload?.message ?? "Could not add the special day."
      })

      // CHANGED: remove special day
      .addCase(removeDoctorSpecialThunk.pending, (state) => {
        state.isScheduleSaving = true
        state.scheduleError = null
        state.scheduleMessage = ""
      })
      .addCase(removeDoctorSpecialThunk.fulfilled, (state, action) => {
        const deletedId = getDeletedScheduleItemId(action.payload)
        state.isScheduleSaving = false
        state.specials = state.specials.filter((special) => special.id !== deletedId)
        state.scheduleMessage = action.payload.message
      })
      .addCase(removeDoctorSpecialThunk.rejected, (state, action) => {
        state.isScheduleSaving = false
        state.scheduleError = action.payload?.message ?? "Could not remove the special day."
      })
  },
})

export const {
  openChamberForm,
  closeChamberForm,
  setChamberField,
  setChamberError,
  resetScheduleForms, // CHANGED
  toggleScheduleDay, // CHANGED
  setScheduleField, // CHANGED
  setLeaveField, // CHANGED
  setSpecialField, // CHANGED
  setPreviewDate, // CHANGED
  setScheduleError, // CHANGED
} = doctorSlice.actions

export default doctorSlice.reducer
