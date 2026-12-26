import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import {
  adminChangeAmbulanceStatusFns, // CHANGED
  adminChangeWardOccupiedFns,
  adminCompleteAmbulanceTripFns, // CHANGED
  adminCreateAmbulanceFns, // CHANGED
  adminDeleteAmbulanceFns, // CHANGED
  adminDispatchAmbulanceFns, // CHANGED
  adminGetAmbulancesFns, // CHANGED
  adminUpdateAmbulanceFns, // CHANGED
  adminCreateBranchFns,
  adminCreateDepartmentFns,
  adminCreateWardFns,
  adminDeleteBranchFns,
  adminDeleteDepartmentFns,
  adminDeleteWardFns,
  adminGetBranchesFns,
  adminGetDepartmentsFns,
  adminGetWardsFns,
  adminHospitalDetailsFns,
  adminUpdateBranchFns,
  adminUpdateBranchStatusFns,
  adminUpdateDepartmentFns,
  adminUpdateDepartmentStatusFns,
  adminUpdateWardFns,
  adminApproveHospitalDoctorFns, // CHANGED
  adminGetHospitalDoctorsFns, // CHANGED
  adminRejectHospitalDoctorFns, // CHANGED
} from "../../api/api-function/adminHospitalDetailsapi.function"
import { toBranchPayload } from "../../services/helper/hospitalHelper/hospitalBranch.helper"
import { toDepartmentPayload } from "../../services/helper/hospitalHelper/hospitalDepartment.helper"
import { toWardPayload } from "../../services/helper/hospitalHelper/hospitalBed.helper"
import { toAmbulancePayload } from "../../services/helper/hospitalHelper/hospitalAmbulance.helper" // CHANGED
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { AdminHospitalDetailsState } from "../../types/interface/adminInterface/AdminManagement.interface"
import type {
  AdminAmbulanceDispatchRequest, // CHANGED
  AdminAmbulanceSaveRequest, // CHANGED
  AdminAmbulanceStatusRequest, // CHANGED
  AdminBranchSaveRequest,
  AdminBranchStatusRequest,
  AdminDepartmentSaveRequest,
  AdminDepartmentStatusRequest,
  AdminHospitalDetails,
  AdminHospitalItemRequest,
  AdminHospitalDoctorRejectRequest, // CHANGED
  AdminHospitalDoctorReviewed, // CHANGED
  AdminWardOccupiedRequest,
  AdminWardSaveRequest,
} from "../../types/type/adminType/AdminManagement.type"
import type { HospitalBranch } from "../../types/type/hospitalType/HospitalBranch.type"
import type { HospitalDepartment } from "../../types/type/hospitalType/HospitalDepartment.type"
import type { HospitalWard } from "../../types/type/hospitalType/HospitalBed.type"
import type { AmbulanceVehicle } from "../../types/type/hospitalType/HospitalAmbulance.type" // CHANGED
import type { HospitalDoctorRequest } from "../../types/type/hospitalType/HospitalDoctor.type" // CHANGED

// CHANGED: new file. One hospital opened from View (like hospital.slice, but with userId)

const initialState: AdminHospitalDetailsState = {
  isLoading: false,
  isError: null,
  details: null,
  branches: [],
  departments: [],
  wards: [],
  ambulances: [], // CHANGED
  doctorLinks: [], // CHANGED
  reject: { id: null, reason: "" }, // CHANGED
  busyId: "", // CHANGED
  form: {
    isOpen: false,
    editId: null,
  },
}

// ================= THUNKS =================
// not using try catch here, errors are already handled in adminHospitalDetailsapi.function.ts

// Overview
export const getAdminHospitalDetailsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/details",
  async (userId, { rejectWithValue }) => {
    const response = await adminHospitalDetailsFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ----- Branches -----
export const getAdminBranchesThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/getBranches",
  async (userId, { rejectWithValue }) => {
    const response = await adminGetBranchesFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = add, id filled = edit
export const saveAdminBranchThunk = createAsyncThunk<ApiResponse, AdminBranchSaveRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/saveBranch",
  async ({ userId, id, values }, { rejectWithValue }) => {
    const payload = toBranchPayload(values)
    const response = id ? await adminUpdateBranchFns(userId, id, payload) : await adminCreateBranchFns(userId, payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateAdminBranchStatusThunk = createAsyncThunk<ApiResponse, AdminBranchStatusRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/branchStatus",
  async ({ userId, id, status }, { rejectWithValue }) => {
    const response = await adminUpdateBranchStatusFns(userId, id, status)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteAdminBranchThunk = createAsyncThunk<ApiResponse, AdminHospitalItemRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/deleteBranch",
  async ({ userId, id }, { rejectWithValue }) => {
    const response = await adminDeleteBranchFns(userId, id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ----- Departments -----
export const getAdminDepartmentsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/getDepartments",
  async (userId, { rejectWithValue }) => {
    const response = await adminGetDepartmentsFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const saveAdminDepartmentThunk = createAsyncThunk<ApiResponse, AdminDepartmentSaveRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/saveDepartment",
  async ({ userId, id, values }, { rejectWithValue }) => {
    const payload = toDepartmentPayload(values)
    const response = id
      ? await adminUpdateDepartmentFns(userId, id, payload)
      : await adminCreateDepartmentFns(userId, payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateAdminDepartmentStatusThunk = createAsyncThunk<
  ApiResponse,
  AdminDepartmentStatusRequest,
  { rejectValue: ApiResponse }
>("adminHospitalDetails/departmentStatus", async ({ userId, id, status }, { rejectWithValue }) => {
  const response = await adminUpdateDepartmentStatusFns(userId, id, status)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

export const deleteAdminDepartmentThunk = createAsyncThunk<ApiResponse, AdminHospitalItemRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/deleteDepartment",
  async ({ userId, id }, { rejectWithValue }) => {
    const response = await adminDeleteDepartmentFns(userId, id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ----- Beds and ICU -----
export const getAdminWardsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/getWards",
  async (userId, { rejectWithValue }) => {
    const response = await adminGetWardsFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const saveAdminWardThunk = createAsyncThunk<ApiResponse, AdminWardSaveRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/saveWard",
  async ({ userId, id, values }, { rejectWithValue }) => {
    const payload = toWardPayload(values)
    const response = id ? await adminUpdateWardFns(userId, id, payload) : await adminCreateWardFns(userId, payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// +1 admit, -1 discharge
export const changeAdminWardOccupiedThunk = createAsyncThunk<ApiResponse, AdminWardOccupiedRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/wardOccupied",
  async ({ userId, id, change }, { rejectWithValue }) => {
    const response = await adminChangeWardOccupiedFns(userId, id, change)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteAdminWardThunk = createAsyncThunk<ApiResponse, AdminHospitalItemRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/deleteWard",
  async ({ userId, id }, { rejectWithValue }) => {
    const response = await adminDeleteWardFns(userId, id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ----- Ambulances ----- (CHANGED: same as hospital.slice, with userId)
export const getAdminAmbulancesThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/getAmbulances",
  async (userId, { rejectWithValue }) => {
    const response = await adminGetAmbulancesFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = add, id filled = edit
export const saveAdminAmbulanceThunk = createAsyncThunk<ApiResponse, AdminAmbulanceSaveRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/saveAmbulance",
  async ({ userId, id, values }, { rejectWithValue }) => {
    const payload = toAmbulancePayload(values)
    const response = id
      ? await adminUpdateAmbulanceFns(userId, id, payload)
      : await adminCreateAmbulanceFns(userId, payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const dispatchAdminAmbulanceThunk = createAsyncThunk<ApiResponse, AdminAmbulanceDispatchRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/dispatchAmbulance",
  async ({ userId, id, trip }, { rejectWithValue }) => {
    const response = await adminDispatchAmbulanceFns(userId, id, trip)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const completeAdminAmbulanceTripThunk = createAsyncThunk<ApiResponse, AdminHospitalItemRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/completeAmbulanceTrip",
  async ({ userId, id }, { rejectWithValue }) => {
    const response = await adminCompleteAmbulanceTripFns(userId, id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// "maintenance" or "available"
export const changeAdminAmbulanceStatusThunk = createAsyncThunk<ApiResponse, AdminAmbulanceStatusRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/changeAmbulanceStatus",
  async ({ userId, id, status }, { rejectWithValue }) => {
    const response = await adminChangeAmbulanceStatusFns(userId, id, status)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteAdminAmbulanceThunk = createAsyncThunk<ApiResponse, AdminHospitalItemRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/deleteAmbulance",
  async ({ userId, id }, { rejectWithValue }) => {
    const response = await adminDeleteAmbulanceFns(userId, id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= SLICE =================
// ----- Doctors (CHANGED: new) -----
export const getAdminHospitalDoctorsThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/doctors",
  async (userId, { rejectWithValue }) => {
    const response = await adminGetHospitalDoctorsFns(userId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const approveAdminHospitalDoctorThunk = createAsyncThunk<ApiResponse, AdminHospitalItemRequest, { rejectValue: ApiResponse }>(
  "adminHospitalDetails/approveDoctor",
  async ({ userId, id }, { rejectWithValue }) => {
    const response = await adminApproveHospitalDoctorFns(userId, id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const rejectAdminHospitalDoctorThunk = createAsyncThunk<
  ApiResponse,
  AdminHospitalDoctorRejectRequest,
  { rejectValue: ApiResponse }
>("adminHospitalDetails/rejectDoctor", async ({ userId, id, reason }, { rejectWithValue }) => {
  const response = await adminRejectHospitalDoctorFns(userId, id, reason)
  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

const adminHospitalDetailsSlice = createSlice({
  name: "adminHospitalDetails",
  initialState,
  reducers: {
    // form in the current tab (no useState)
    openAddForm: (state) => {
      state.form.isOpen = true
      state.form.editId = null
    },
    openEditForm: (state, action) => {
      state.form.isOpen = true
      state.form.editId = action.payload
    },
    closeForm: (state) => {
      state.form.isOpen = false
      state.form.editId = null
    },
    // leaving the page -> forget this hospital
    clearAdminHospitalDetails: () => initialState,
    // CHANGED: reject reason box (no useState)
    openRejectBox: (state, action) => {
      state.reject.id = action.payload
      state.reject.reason = ""
    },
    closeRejectBox: (state) => {
      state.reject.id = null
      state.reject.reason = ""
    },
    setRejectReason: (state, action) => {
      state.reject.reason = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // ----- Overview -----
      .addCase(getAdminHospitalDetailsThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getAdminHospitalDetailsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.details = (action.payload.data as { hospital: AdminHospitalDetails }).hospital
      })
      .addCase(getAdminHospitalDetailsThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the hospital."
      })

      // ----- Branches -----
      .addCase(getAdminBranchesThunk.fulfilled, (state, action) => {
        state.branches = (action.payload.data as { branches: HospitalBranch[] }).branches
      })
      // add -> push, edit -> replace
      .addCase(saveAdminBranchThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { branch: HospitalBranch }).branch
        const exists = state.branches.some((branch) => branch.id === saved.id)
        state.branches = exists
          ? state.branches.map((branch) => (branch.id === saved.id ? saved : branch))
          : [...state.branches, saved]
      })
      .addCase(updateAdminBranchStatusThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { branch: HospitalBranch }).branch
        state.branches = state.branches.map((branch) => (branch.id === saved.id ? saved : branch))
      })
      .addCase(deleteAdminBranchThunk.fulfilled, (state, action) => {
        state.branches = state.branches.filter((branch) => branch.id !== action.meta.arg.id)
      })

      // ----- Departments -----
      .addCase(getAdminDepartmentsThunk.fulfilled, (state, action) => {
        state.departments = (action.payload.data as { departments: HospitalDepartment[] }).departments
      })
      .addCase(saveAdminDepartmentThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { department: HospitalDepartment }).department
        const exists = state.departments.some((department) => department.id === saved.id)
        state.departments = exists
          ? state.departments.map((department) => (department.id === saved.id ? saved : department))
          : [...state.departments, saved]
      })
      .addCase(updateAdminDepartmentStatusThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { department: HospitalDepartment }).department
        state.departments = state.departments.map((department) => (department.id === saved.id ? saved : department))
      })
      .addCase(deleteAdminDepartmentThunk.fulfilled, (state, action) => {
        state.departments = state.departments.filter((department) => department.id !== action.meta.arg.id)
      })

      // ----- Beds and ICU -----
      .addCase(getAdminWardsThunk.fulfilled, (state, action) => {
        state.wards = (action.payload.data as { wards: HospitalWard[] }).wards
      })
      .addCase(saveAdminWardThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ward: HospitalWard }).ward
        const exists = state.wards.some((ward) => ward.id === saved.id)
        state.wards = exists ? state.wards.map((ward) => (ward.id === saved.id ? saved : ward)) : [...state.wards, saved]
      })
      .addCase(changeAdminWardOccupiedThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ward: HospitalWard }).ward
        state.wards = state.wards.map((ward) => (ward.id === saved.id ? saved : ward))
      })
      .addCase(deleteAdminWardThunk.fulfilled, (state, action) => {
        state.wards = state.wards.filter((ward) => ward.id !== action.meta.arg.id)
      })
      // ----- Ambulances ----- (CHANGED)
      .addCase(getAdminAmbulancesThunk.fulfilled, (state, action) => {
        state.ambulances = (action.payload.data as { ambulances: AmbulanceVehicle[] }).ambulances
      })
      // add -> push, edit -> replace
      .addCase(saveAdminAmbulanceThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        const exists = state.ambulances.some((item) => item.id === saved.id)
        state.ambulances = exists
          ? state.ambulances.map((item) => (item.id === saved.id ? saved : item))
          : [...state.ambulances, saved]
      })
      // dispatch / complete / status -> replace with the updated ambulance
      .addCase(dispatchAdminAmbulanceThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        state.ambulances = state.ambulances.map((item) => (item.id === saved.id ? saved : item))
      })
      .addCase(completeAdminAmbulanceTripThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        state.ambulances = state.ambulances.map((item) => (item.id === saved.id ? saved : item))
      })
      .addCase(changeAdminAmbulanceStatusThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        state.ambulances = state.ambulances.map((item) => (item.id === saved.id ? saved : item))
      })
      .addCase(deleteAdminAmbulanceThunk.fulfilled, (state, action) => {
        state.ambulances = state.ambulances.filter((item) => item.id !== action.meta.arg.id)
      })

      // ----- Doctors (CHANGED) -----
      .addCase(getAdminHospitalDoctorsThunk.fulfilled, (state, action) => {
        state.doctorLinks = (action.payload.data as { doctors: HospitalDoctorRequest[] }).doctors
      })
      .addCase(approveAdminHospitalDoctorThunk.pending, (state, action) => {
        state.busyId = action.meta.arg.id
      })
      .addCase(approveAdminHospitalDoctorThunk.fulfilled, (state, action) => {
        const reviewed = action.payload.data as AdminHospitalDoctorReviewed
        state.doctorLinks = state.doctorLinks.map((item) =>
          item.linkId === reviewed.linkId ? { ...item, ...reviewed } : item,
        )
        state.busyId = ""
      })
      .addCase(approveAdminHospitalDoctorThunk.rejected, (state) => {
        state.busyId = ""
      })
      .addCase(rejectAdminHospitalDoctorThunk.pending, (state, action) => {
        state.busyId = action.meta.arg.id
      })
      .addCase(rejectAdminHospitalDoctorThunk.fulfilled, (state, action) => {
        const reviewed = action.payload.data as AdminHospitalDoctorReviewed
        state.doctorLinks = state.doctorLinks.map((item) =>
          item.linkId === reviewed.linkId ? { ...item, ...reviewed } : item,
        )
        state.busyId = ""
        state.reject = { id: null, reason: "" }
      })
      .addCase(rejectAdminHospitalDoctorThunk.rejected, (state) => {
        state.busyId = ""
      })
  },
})

export const {
  openAddForm,
  openEditForm,
  closeForm,
  clearAdminHospitalDetails,
  openRejectBox, // CHANGED
  closeRejectBox, // CHANGED
  setRejectReason, // CHANGED
} = adminHospitalDetailsSlice.actions

export default adminHospitalDetailsSlice.reducer
