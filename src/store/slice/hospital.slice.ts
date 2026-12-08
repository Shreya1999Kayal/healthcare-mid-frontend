import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit" // CHANGED: PayloadAction for setEmergencyBranchFilter
import {
  changeAmbulanceStatusFns, // CHANGED
  changeBloodStockFns, // CHANGED: blood stock
  getBloodStockFns, // CHANGED: blood stock
  completeAmbulanceTripFns, // CHANGED
  createAmbulanceFns, // CHANGED
  deleteAmbulanceFns, // CHANGED
  dispatchAmbulanceFns, // CHANGED
  getAmbulancesFns, // CHANGED
  updateAmbulanceFns, // CHANGED
  changeWardOccupiedFns, // CHANGED
  createBranchFns,
  createDepartmentFns, // CHANGED
  createWardFns, // CHANGED
  deleteBranchFns,
  deleteDepartmentFns, // CHANGED
  deleteWardFns, // CHANGED
  getBranchesFns,
  getDepartmentsFns, // CHANGED
  getHospitalVerificationFns,
  getWardsFns, // CHANGED
  resubmitHospitalVerificationFns,
  submitHospitalVerificationFns,
  updateBranchFns,
  updateBranchStatusFns,
  updateDepartmentFns, // CHANGED
  updateDepartmentStatusFns, // CHANGED
  updateWardFns, // CHANGED
  assignEmergencyCaseFns, // CHANGED
  changeEmergencyStatusFns, // CHANGED
  changeErStatusFns, // CHANGED
  createEmergencyCaseFns, // CHANGED
  getEmergencyCasesFns, // CHANGED
  updateEmergencyCaseFns, // CHANGED
  createStaffFns, // CHANGED: staff
  deleteStaffFns, // CHANGED: staff
  getStaffFns, // CHANGED: staff
  updateStaffFns, // CHANGED: staff
  getHospitalProfileFns, // CHANGED: profile
  updateHospitalProfileFns, // CHANGED: profile
  addHospitalPhotosFns, // CHANGED: profile
  deleteHospitalPhotoFns, // CHANGED: profile
} from "../../services/api/api-function/hospital.function" // CHANGED (add to the existing import)
import { getVerificationFromResponse, toVerificationFormData } from "../../services/helper/hospitalHelper/hospitalVerification.helper" // CHANGED
import type { ApiResponse } from "../../types/interface/auth.interface"
import type { HospitalState } from "../../types/interface/hospitalInterface/HospitalVerification.interface"
import type { VerificationSubmitRequest } from "../../types/type/hospitalType/HospitalVerification.type" // CHANGED
import type { RootState } from "../../types/type/redux.type"
import { toBranchPayload } from "../../services/helper/hospitalHelper/hospitalBranch.helper" // CHANGED
import type { BranchSaveRequest, BranchStatusRequest, HospitalBranch } from "../../types/type/hospitalType/HospitalBranch.type" // CHANGED
import { toDepartmentPayload } from "../../services/helper/hospitalHelper/hospitalDepartment.helper" // CHANGED
import type { DepartmentSaveRequest, DepartmentStatusRequest, HospitalDepartment } from "../../types/type/hospitalType/HospitalDepartment.type" // CHANGED
import { toWardPayload } from "../../services/helper/hospitalHelper/hospitalBed.helper" // CHANGED
import type { HospitalWard, WardOccupiedRequest, WardSaveRequest } from "../../types/type/hospitalType/HospitalBed.type" // CHANGED
import { toAmbulancePayload } from "../../services/helper/hospitalHelper/hospitalAmbulance.helper" // CHANGED
import type {
  AmbulanceDispatchRequest,
  AmbulanceSaveRequest,
  AmbulanceStatusRequest,
  AmbulanceVehicle,
} from "../../types/type/hospitalType/HospitalAmbulance.type" // CHANGED
import type { BloodStockChangeRequest, BloodStockItem } from "../../types/type/hospitalType/HospitalBlood.type" // CHANGED: blood stock
import { toEmergencyEditPayload, toEmergencyPayload } from "../../services/helper/hospitalHelper/hospitalEmergency.helper" // CHANGED
import type {
  EmergencyAssignRequest,
  EmergencyCase,
  EmergencySaveRequest,
  EmergencyStatusRequest,
  ErStatusRequest,
} from "../../types/type/hospitalType/HospitalEmergency.type" // CHANGED
import { toStaffPayload } from "../../services/helper/hospitalHelper/hospitalStaff.helper" // CHANGED
import type { HospitalStaff, StaffSaveRequest } from "../../types/type/hospitalType/HospitalStaff.type" // CHANGED
import type { HospitalProfileDetails, HospitalProfilePayload } from "../../types/type/hospitalType/HospitalProfile.type" // CHANGED

const initialState: HospitalState = {
  verification: null,
  branches: [], // CHANGED
  departments: [], // CHANGED: empty at first, filled only from the API
  wards: [], // CHANGED: empty at first, filled only from the API
  ambulances: [], // CHANGED: empty at first, filled only from the API
  emergencyCases: [], // CHANGED: empty at first, filled only from the API
  emergencyBranchFilter: "all", // CHANGED: branch pill (kept in Redux, no useState)
  bloodStock: [], // CHANGED: filled from the API (8 blood groups)
  staff: [], // CHANGED: empty at first, filled only from the API
  profile: null, // CHANGED: filled only from the API
  profileEditing: false, // CHANGED
  isLoading: false,
  isError: null,
}

export const getHospitalVerificationThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getVerification",
  async (_, { rejectWithValue }) => {
    // not using try catch here, errors are already handled in hospital.function.ts
    const response = await getHospitalVerificationFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const submitHospitalVerificationThunk = createAsyncThunk<
  ApiResponse,
  VerificationSubmitRequest,
  { state: RootState; rejectValue: ApiResponse }
>("hospital/submitVerification", async ({ details, documents }, { getState, rejectWithValue }) => {
  const payload = toVerificationFormData(details, documents) // CHANGED: form fields + PDFs

  // rejected -> PUT (send again), otherwise POST (first time)
  const status = getState().hospital.verification?.status
  const response =
    status === "rejected" ? await resubmitHospitalVerificationFns(payload) : await submitHospitalVerificationFns(payload)

  if (response.success) {
    return response
  } else {
    return rejectWithValue(response)
  }
})

// ================= BRANCHES ================= (CHANGED)
export const getBranchesThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getBranches",
  async (_, { rejectWithValue }) => {
    const response = await getBranchesFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = add, id filled = edit
export const saveBranchThunk = createAsyncThunk<ApiResponse, BranchSaveRequest, { rejectValue: ApiResponse }>(
  "hospital/saveBranch",
  async ({ id, values }, { rejectWithValue }) => {
    const payload = toBranchPayload(values)
    const response = id ? await updateBranchFns(id, payload) : await createBranchFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateBranchStatusThunk = createAsyncThunk<ApiResponse, BranchStatusRequest, { rejectValue: ApiResponse }>(
  "hospital/updateBranchStatus",
  async ({ id, status }, { rejectWithValue }) => {
    const response = await updateBranchStatusFns(id, status)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteBranchThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospital/deleteBranch",
  async (id, { rejectWithValue }) => {
    const response = await deleteBranchFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= DEPARTMENTS ================= (CHANGED: same pattern as branches)
export const getDepartmentsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getDepartments",
  async (_, { rejectWithValue }) => {
    const response = await getDepartmentsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = add, id filled = edit
export const saveDepartmentThunk = createAsyncThunk<ApiResponse, DepartmentSaveRequest, { rejectValue: ApiResponse }>(
  "hospital/saveDepartment",
  async ({ id, values }, { rejectWithValue }) => {
    const payload = toDepartmentPayload(values)
    const response = id ? await updateDepartmentFns(id, payload) : await createDepartmentFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateDepartmentStatusThunk = createAsyncThunk<ApiResponse, DepartmentStatusRequest, { rejectValue: ApiResponse }>(
  "hospital/updateDepartmentStatus",
  async ({ id, status }, { rejectWithValue }) => {
    const response = await updateDepartmentStatusFns(id, status)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteDepartmentThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospital/deleteDepartment",
  async (id, { rejectWithValue }) => {
    const response = await deleteDepartmentFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= BEDS AND ICU ================= (CHANGED: same pattern as departments)
export const getWardsThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getWards",
  async (_, { rejectWithValue }) => {
    const response = await getWardsFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = add, id filled = edit
export const saveWardThunk = createAsyncThunk<ApiResponse, WardSaveRequest, { rejectValue: ApiResponse }>(
  "hospital/saveWard",
  async ({ id, values }, { rejectWithValue }) => {
    const payload = toWardPayload(values)
    const response = id ? await updateWardFns(id, payload) : await createWardFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// +1 admit, -1 discharge
export const changeWardOccupiedThunk = createAsyncThunk<ApiResponse, WardOccupiedRequest, { rejectValue: ApiResponse }>(
  "hospital/changeWardOccupied",
  async ({ id, change }, { rejectWithValue }) => {
    const response = await changeWardOccupiedFns(id, change)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteWardThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospital/deleteWard",
  async (id, { rejectWithValue }) => {
    const response = await deleteWardFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= AMBULANCES ================= (CHANGED: same pattern as wards)
export const getAmbulancesThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getAmbulances",
  async (_, { rejectWithValue }) => {
    const response = await getAmbulancesFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = add, id filled = edit
export const saveAmbulanceThunk = createAsyncThunk<ApiResponse, AmbulanceSaveRequest, { rejectValue: ApiResponse }>(
  "hospital/saveAmbulance",
  async ({ id, values }, { rejectWithValue }) => {
    const payload = toAmbulancePayload(values)
    const response = id ? await updateAmbulanceFns(id, payload) : await createAmbulanceFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const dispatchAmbulanceThunk = createAsyncThunk<ApiResponse, AmbulanceDispatchRequest, { rejectValue: ApiResponse }>(
  "hospital/dispatchAmbulance",
  async ({ id, trip }, { rejectWithValue }) => {
    const response = await dispatchAmbulanceFns(id, trip)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const completeAmbulanceTripThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospital/completeAmbulanceTrip",
  async (id, { rejectWithValue }) => {
    const response = await completeAmbulanceTripFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// "maintenance" or "available"
export const changeAmbulanceStatusThunk = createAsyncThunk<ApiResponse, AmbulanceStatusRequest, { rejectValue: ApiResponse }>(
  "hospital/changeAmbulanceStatus",
  async ({ id, status }, { rejectWithValue }) => {
    const response = await changeAmbulanceStatusFns(id, status)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteAmbulanceThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospital/deleteAmbulance",
  async (id, { rejectWithValue }) => {
    const response = await deleteAmbulanceFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= EMERGENCY ================= (CHANGED)
export const getEmergencyCasesThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getEmergencyCases",
  async (_, { rejectWithValue }) => {
    const response = await getEmergencyCasesFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = register, id filled = edit
export const saveEmergencyCaseThunk = createAsyncThunk<ApiResponse, EmergencySaveRequest, { rejectValue: ApiResponse }>(
  "hospital/saveEmergencyCase",
  async ({ id, values }, { rejectWithValue }) => {
    const response = id
      ? await updateEmergencyCaseFns(id, toEmergencyEditPayload(values))
      : await createEmergencyCaseFns(toEmergencyPayload(values))
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const assignEmergencyCaseThunk = createAsyncThunk<ApiResponse, EmergencyAssignRequest, { rejectValue: ApiResponse }>(
  "hospital/assignEmergencyCase",
  async ({ id, departmentId, assignedDoctor }, { rejectWithValue }) => {
    const response = await assignEmergencyCaseFns(id, { departmentId, assignedDoctor })
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const changeEmergencyStatusThunk = createAsyncThunk<ApiResponse, EmergencyStatusRequest, { rejectValue: ApiResponse }>(
  "hospital/changeEmergencyStatus",
  async ({ id, body }, { rejectWithValue }) => {
    const response = await changeEmergencyStatusFns(id, body)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const changeErStatusThunk = createAsyncThunk<ApiResponse, ErStatusRequest, { rejectValue: ApiResponse }>(
  "hospital/changeErStatus",
  async ({ branchId, accepting }, { rejectWithValue }) => {
    const response = await changeErStatusFns(branchId, accepting)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// CHANGED: put the updated case in place of the old one
const replaceCase = (cases: EmergencyCase[], saved: EmergencyCase) =>
  cases.map((item) => (item.id === saved.id ? saved : item))
// ================= BLOOD STOCK ================= (CHANGED: same pattern as ambulances)
export const getBloodStockThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getBloodStock",
  async (_, { rejectWithValue }) => {
    const response = await getBloodStockFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// "increase" = + button, "decrease" = - button
export const changeBloodStockThunk = createAsyncThunk<ApiResponse, BloodStockChangeRequest, { rejectValue: ApiResponse }>(
  "hospital/changeBloodStock",
  async (data, { rejectWithValue }) => {
    const response = await changeBloodStockFns(data)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= STAFF ================= (CHANGED: same pattern as departments)
export const getStaffThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getStaff",
  async (_, { rejectWithValue }) => {
    const response = await getStaffFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// id empty = add, id filled = edit (also used for active / inactive)
export const saveStaffThunk = createAsyncThunk<ApiResponse, StaffSaveRequest, { rejectValue: ApiResponse }>(
  "hospital/saveStaff",
  async ({ id, values }, { rejectWithValue }) => {
    const payload = toStaffPayload(values)
    const response = id ? await updateStaffFns(id, payload) : await createStaffFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteStaffThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospital/deleteStaff",
  async (id, { rejectWithValue }) => {
    const response = await deleteStaffFns(id)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

// ================= PROFILE ================= // CHANGED
export const getHospitalProfileThunk = createAsyncThunk<ApiResponse, void, { rejectValue: ApiResponse }>(
  "hospital/getProfile",
  async (_, { rejectWithValue }) => {
    const response = await getHospitalProfileFns()
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const updateHospitalProfileThunk = createAsyncThunk<ApiResponse, HospitalProfilePayload, { rejectValue: ApiResponse }>(
  "hospital/updateProfile",
  async (payload, { rejectWithValue }) => {
    const response = await updateHospitalProfileFns(payload)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const addHospitalPhotosThunk = createAsyncThunk<ApiResponse, FormData, { rejectValue: ApiResponse }>(
  "hospital/addPhotos",
  async (formData, { rejectWithValue }) => {
    const response = await addHospitalPhotosFns(formData)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

export const deleteHospitalPhotoThunk = createAsyncThunk<ApiResponse, string, { rejectValue: ApiResponse }>(
  "hospital/deletePhoto",
  async (photoId, { rejectWithValue }) => {
    const response = await deleteHospitalPhotoFns(photoId)
    if (response.success) {
      return response
    } else {
      return rejectWithValue(response)
    }
  },
)

const hospitalSlice = createSlice({
  name: "hospital",
  initialState,
  reducers: {
    // CHANGED: branch pill on the Emergency page ("all" or a branch id)
    setEmergencyBranchFilter: (state, action: PayloadAction<string>) => {
      state.emergencyBranchFilter = action.payload
    },
    // CHANGED: Profile page view / edit mode
    setProfileEditing: (state, action: PayloadAction<boolean>) => {
      state.profileEditing = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      // get verification
      .addCase(getHospitalVerificationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(getHospitalVerificationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.verification = getVerificationFromResponse(action.payload)
      })
      .addCase(getHospitalVerificationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not load the verification."
      })

      // submit / resubmit verification
      .addCase(submitHospitalVerificationThunk.pending, (state) => {
        state.isLoading = true
        state.isError = null
      })
      .addCase(submitHospitalVerificationThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.verification = getVerificationFromResponse(action.payload) // now pending
      })
      .addCase(submitHospitalVerificationThunk.rejected, (state, action) => {
        state.isLoading = false
        state.isError = action.payload?.message ?? "Could not send the verification."
      })

      // ================= BRANCHES ================= (CHANGED)
      .addCase(getBranchesThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBranchesThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.branches = (action.payload.data as { branches: HospitalBranch[] }).branches
      })
      .addCase(getBranchesThunk.rejected, (state) => {
        state.isLoading = false
      })

      // add -> push, edit -> replace
      .addCase(saveBranchThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { branch: HospitalBranch }).branch
        const exists = state.branches.some((branch) => branch.id === saved.id)
        state.branches = exists
          ? state.branches.map((branch) => (branch.id === saved.id ? saved : branch))
          : [...state.branches, saved]
      })

      .addCase(updateBranchStatusThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { branch: HospitalBranch }).branch
        state.branches = state.branches.map((branch) => (branch.id === saved.id ? saved : branch))
      })

      .addCase(deleteBranchThunk.fulfilled, (state, action) => {
        const { id } = action.payload.data as { id: string }
        state.branches = state.branches.filter((branch) => branch.id !== id)
      })

      // ================= DEPARTMENTS ================= (CHANGED)
      .addCase(getDepartmentsThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getDepartmentsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.departments = (action.payload.data as { departments: HospitalDepartment[] }).departments
      })
      .addCase(getDepartmentsThunk.rejected, (state) => {
        state.isLoading = false
      })

      // add -> push, edit -> replace
      .addCase(saveDepartmentThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { department: HospitalDepartment }).department
        const exists = state.departments.some((department) => department.id === saved.id)
        state.departments = exists
          ? state.departments.map((department) => (department.id === saved.id ? saved : department))
          : [...state.departments, saved]
      })

      .addCase(updateDepartmentStatusThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { department: HospitalDepartment }).department
        state.departments = state.departments.map((department) => (department.id === saved.id ? saved : department))
      })

      .addCase(deleteDepartmentThunk.fulfilled, (state, action) => {
        const { id } = action.payload.data as { id: string }
        state.departments = state.departments.filter((department) => department.id !== id)
      })

      // ================= BEDS AND ICU ================= (CHANGED)
      .addCase(getWardsThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getWardsThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.wards = (action.payload.data as { wards: HospitalWard[] }).wards
      })
      .addCase(getWardsThunk.rejected, (state) => {
        state.isLoading = false
      })

      // add -> push, edit -> replace
      .addCase(saveWardThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ward: HospitalWard }).ward
        const exists = state.wards.some((ward) => ward.id === saved.id)
        state.wards = exists ? state.wards.map((ward) => (ward.id === saved.id ? saved : ward)) : [...state.wards, saved]
      })

      // admit / discharge -> replace with the updated ward
      .addCase(changeWardOccupiedThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ward: HospitalWard }).ward
        state.wards = state.wards.map((ward) => (ward.id === saved.id ? saved : ward))
      })

      .addCase(deleteWardThunk.fulfilled, (state, action) => {
        const { id } = action.payload.data as { id: string }
        state.wards = state.wards.filter((ward) => ward.id !== id)
      })

      // ================= AMBULANCES ================= (CHANGED)
      .addCase(getAmbulancesThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getAmbulancesThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.ambulances = (action.payload.data as { ambulances: AmbulanceVehicle[] }).ambulances
      })
      .addCase(getAmbulancesThunk.rejected, (state) => {
        state.isLoading = false
      })

      // add -> push, edit -> replace
      .addCase(saveAmbulanceThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        const exists = state.ambulances.some((item) => item.id === saved.id)
        state.ambulances = exists
          ? state.ambulances.map((item) => (item.id === saved.id ? saved : item))
          : [...state.ambulances, saved]
      })

      // dispatch / complete / status -> replace with the updated ambulance
      .addCase(dispatchAmbulanceThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        state.ambulances = state.ambulances.map((item) => (item.id === saved.id ? saved : item))
      })
      .addCase(completeAmbulanceTripThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        state.ambulances = state.ambulances.map((item) => (item.id === saved.id ? saved : item))
      })
      .addCase(changeAmbulanceStatusThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { ambulance: AmbulanceVehicle }).ambulance
        state.ambulances = state.ambulances.map((item) => (item.id === saved.id ? saved : item))
      })

      .addCase(deleteAmbulanceThunk.fulfilled, (state, action) => {
        const { id } = action.payload.data as { id: string }
        state.ambulances = state.ambulances.filter((item) => item.id !== id)
      })

      // ================= EMERGENCY ================= (CHANGED)
      .addCase(getEmergencyCasesThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getEmergencyCasesThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.emergencyCases = (action.payload.data as { emergencyCases: EmergencyCase[] }).emergencyCases
      })
      .addCase(getEmergencyCasesThunk.rejected, (state) => {
        state.isLoading = false
      })

      // register -> on top, edit -> replace
      .addCase(saveEmergencyCaseThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { emergencyCase: EmergencyCase }).emergencyCase
        const exists = state.emergencyCases.some((item) => item.id === saved.id)
        state.emergencyCases = exists ? replaceCase(state.emergencyCases, saved) : [saved, ...state.emergencyCases]
      })

      // assign / status -> replace with the updated case
      .addCase(assignEmergencyCaseThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { emergencyCase: EmergencyCase }).emergencyCase
        state.emergencyCases = replaceCase(state.emergencyCases, saved)
      })
      .addCase(changeEmergencyStatusThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { emergencyCase: EmergencyCase }).emergencyCase
        state.emergencyCases = replaceCase(state.emergencyCases, saved)
      })

      // ER status -> update that branch only
      .addCase(changeErStatusThunk.fulfilled, (state, action) => {
        const { id, erAccepting } = action.payload.data as { id: string; erAccepting: boolean }
        state.branches = state.branches.map((branch) => (branch.id === id ? { ...branch, erAccepting } : branch))
      })
      // ================= BLOOD STOCK ================= (CHANGED)
      .addCase(getBloodStockThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getBloodStockThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.bloodStock = (action.payload.data as { bloodStock: BloodStockItem[] }).bloodStock
      })
      .addCase(getBloodStockThunk.rejected, (state) => {
        state.isLoading = false
      })

      // + / - -> replace only that blood group
      .addCase(changeBloodStockThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { bloodStock: BloodStockItem }).bloodStock
        state.bloodStock = state.bloodStock.map((item) => (item.group === saved.group ? saved : item))
      })

      // ================= STAFF ================= (CHANGED)
      .addCase(getStaffThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getStaffThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.staff = (action.payload.data as { staff: HospitalStaff[] }).staff
      })
      .addCase(getStaffThunk.rejected, (state) => {
        state.isLoading = false
      })

      // add -> push, edit -> replace
      .addCase(saveStaffThunk.fulfilled, (state, action) => {
        const saved = (action.payload.data as { staff: HospitalStaff }).staff
        const exists = state.staff.some((member) => member.id === saved.id)
        state.staff = exists
          ? state.staff.map((member) => (member.id === saved.id ? saved : member))
          : [...state.staff, saved]
      })

      .addCase(deleteStaffThunk.fulfilled, (state, action) => {
        const { id } = action.payload.data as { id: string }
        state.staff = state.staff.filter((member) => member.id !== id)
      })

      // ================= PROFILE ================= (CHANGED)
      .addCase(getHospitalProfileThunk.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getHospitalProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false
        state.profile = (action.payload.data as { profile: HospitalProfileDetails }).profile
      })
      .addCase(getHospitalProfileThunk.rejected, (state) => {
        state.isLoading = false
      })

      // saved -> new profile, back to view mode
      .addCase(updateHospitalProfileThunk.fulfilled, (state, action) => {
        state.profile = (action.payload.data as { profile: HospitalProfileDetails }).profile
        state.profileEditing = false
      })

      // photos added / deleted -> backend sends the whole profile again
      .addCase(addHospitalPhotosThunk.fulfilled, (state, action) => {
        state.profile = (action.payload.data as { profile: HospitalProfileDetails }).profile
      })
      .addCase(deleteHospitalPhotoThunk.fulfilled, (state, action) => {
        state.profile = (action.payload.data as { profile: HospitalProfileDetails }).profile
      })
  },
})

export const { setEmergencyBranchFilter, setProfileEditing } = hospitalSlice.actions // CHANGED: added setProfileEditing

export default hospitalSlice.reducer
