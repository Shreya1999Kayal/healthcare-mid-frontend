import { formatTripTime } from "./hospitalAmbulance.helper" // CHANGED: reuse ISO date -> "10:45 pm"
import type { HospitalDoctor } from "../../../types/type/hospitalType/HospitalDoctor.type" // CHANGED: real doctors
import {
  ALL_BRANCHES,
  activeEmergencyStatuses,
  emergencyActions,
  emptyEmergencyForm,
  priorityRank,
} from "../../../constants/hospitalConstants/hospitalEmergency.constants"
import type { HospitalBranch } from "../../../types/type/hospitalType/HospitalBranch.type"
import type { HospitalDepartment } from "../../../types/type/hospitalType/HospitalDepartment.type"
import type { HospitalWard } from "../../../types/type/hospitalType/HospitalBed.type"
import type {
  EmergencyCase,
  EmergencyCaseFormValues,
  EmergencyCasePayload,
  EmergencyEditPayload,
  EmergencyFilter,
  EmergencyFormErrors,
  EmergencyStatus,
} from "../../../types/type/hospitalType/HospitalEmergency.type"

export const isActiveEmergency = (status: EmergencyStatus) => activeEmergencyStatuses.includes(status)

// CHANGED: left the hospital (admitted is not closed any more)
export const isClosedEmergency = (status: EmergencyStatus) => status === "discharged" || status === "transferred"

// CHANGED: which cases each tab shows
const matchesEmergencyFilter = (status: EmergencyStatus, filter: EmergencyFilter) => {
  if (filter === "active") return !isClosedEmergency(status) // stays here until discharge
  if (filter === "admitted") return status === "admitted"
  if (filter === "closed") return isClosedEmergency(status)
  return true // all
}

export const getEmergencyActions = (status: EmergencyStatus) => emergencyActions[status]

// Critical first; same priority keeps the list order
export const sortEmergencyCases = (cases: EmergencyCase[]) =>
  [...cases].sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])

// CHANGED: backend date -> "10:45 pm"
export const formatEmergencyTime = (at: string) => formatTripTime(at)

// CHANGED: closed today = case is closed and its last timeline line is from today
export const isClosedToday = (item: EmergencyCase) => {
  if (!isClosedEmergency(item.status)) return false // CHANGED
  const last = item.timeline[item.timeline.length - 1]
  return Boolean(last) && new Date(last.at).toDateString() === new Date().toDateString()
}

// CHANGED: lists used by the form and the card
export const getActiveBranches = (branches: HospitalBranch[]) => branches.filter((branch) => branch.status === "active")

export const getOpenDepartments = (departments: HospitalDepartment[]) =>
  departments.filter((department) => department.status === "open")

export const getFreeWards = (wards: HospitalWard[]) => wards.filter((ward) => ward.occupied < ward.total)

// CHANGED: hospital's own doctors; same specialisation as the department first, else all of them
export const getEmergencyDoctorOptions = (doctors: HospitalDoctor[], departmentName: string) => {
  const sameDepartment = doctors.filter(
    (doctor) => doctor.specialisation.toLowerCase() === departmentName.toLowerCase(),
  )

  return (sameDepartment.length > 0 ? sameDepartment : doctors).map((doctor) => doctor.name)
}

// CHANGED: isEdit = arrival fields are not checked (they can't change)
export const validateEmergencyCase = (form: EmergencyCaseFormValues, isEdit = false): EmergencyFormErrors => {
  const errors: EmergencyFormErrors = {}
  const age = Number(form.age)

  // Name and age can be empty for an unknown patient
  if (form.age && (age < 0 || age > 120)) errors.age = "Enter an age between 0 and 120"
  if (!form.branchId) errors.branchId = "Pick the branch" // CHANGED
  if (!form.caseType) errors.caseType = "Pick the case type"
  if (!form.priority) errors.priority = "Pick the priority"
  if (!form.complaint.trim()) errors.complaint = "Write what happened"

  if (!isEdit) {
    if (!form.arrivalMode) errors.arrivalMode = "Pick how the patient is coming"
    // CHANGED: our ambulance needs a pickup place, outside ambulance needs its number
    if (form.arrivalMode === "ambulance" && !form.ambulanceId && !form.ambulanceNo.trim()) {
      errors.ambulanceNo = "Pick our ambulance or write the number"
    }
    if (form.arrivalMode === "ambulance" && form.ambulanceId && !form.pickup.trim()) {
      errors.pickup = "Pickup place is required"
    }
  }

  return errors
}

// CHANGED: new form starts with the main branch picked
export const getNewEmergencyForm = (branches: HospitalBranch[]): EmergencyCaseFormValues => {
  const mainBranch = branches.find((branch) => branch.isMain) ?? branches[0]
  return { ...emptyEmergencyForm, branchId: mainBranch ? mainBranch.id : "" }
}

// CHANGED: case -> edit form values
export const toEmergencyForm = (item: EmergencyCase): EmergencyCaseFormValues => ({
  patient: item.patient === "Unknown" ? "" : item.patient,
  age: item.age !== undefined ? String(item.age) : "",
  gender: item.gender,
  caseType: item.caseType,
  priority: item.priority,
  complaint: item.complaint,
  arrivalMode: item.arrivalMode,
  ambulanceNo: item.ambulanceNo,
  branchId: item.branchId,
  departmentId: item.departmentId,
  ambulanceId: item.ambulanceId,
  pickup: "",
})

// CHANGED: form -> body for Register (replaces the old mock fromEmergencyForm)
export const toEmergencyPayload = (form: EmergencyCaseFormValues): EmergencyCasePayload => {
  const isAmbulance = form.arrivalMode === "ambulance"
  const ambulanceId = isAmbulance ? form.ambulanceId : ""

  return {
    patient: form.patient.trim(),
    age: form.age ? Number(form.age) : null,
    gender: form.gender,
    caseType: form.caseType,
    priority: form.priority,
    complaint: form.complaint.trim(),
    branchId: form.branchId,
    departmentId: form.departmentId,
    arrivalMode: form.arrivalMode,
    ambulanceId,
    ambulanceNo: isAmbulance && !ambulanceId ? form.ambulanceNo.trim().toUpperCase() : "",
    pickup: ambulanceId ? form.pickup.trim() : "",
  }
}

// CHANGED: form -> body for Edit
export const toEmergencyEditPayload = (form: EmergencyCaseFormValues): EmergencyEditPayload => ({
  patient: form.patient.trim(),
  age: form.age ? Number(form.age) : null,
  gender: form.gender,
  caseType: form.caseType,
  priority: form.priority,
  complaint: form.complaint.trim(),
  branchId: form.branchId,
  departmentId: form.departmentId,
})

// Active / closed tab + search (patient or complaint) + CHANGED: branch pill
export const filterEmergencyCases = (
  cases: EmergencyCase[],
  filter: EmergencyFilter,
  search: string,
  branchFilter: string,
) => {
  const text = search.trim().toLowerCase()

  return cases.filter((item) => {
    const matchesFilter = matchesEmergencyFilter(item.status, filter) // CHANGED
    const matchesSearch = !text || item.patient.toLowerCase().includes(text) || item.complaint.toLowerCase().includes(text)
    const matchesBranch = branchFilter === ALL_BRANCHES || item.branchId === branchFilter

    return matchesFilter && matchesSearch && matchesBranch
  })
}
