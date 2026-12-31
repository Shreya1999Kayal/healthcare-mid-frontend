import { useEffect } from "react"
import { toast } from "sonner"
import { useAppDispatch } from "./useRedux"
import {
  assignEmergencyCaseThunk,
  changeEmergencyStatusThunk,
  getAmbulancesThunk,
  getBranchesThunk,
  getDepartmentsThunk,
  getEmergencyCasesThunk,
  getWardsThunk,
  saveEmergencyCaseThunk,
} from "../store/slice/hospital.slice"
import { isActiveEmergency } from "../services/helper/hospitalHelper/hospitalEmergency.helper"
import type {
  EmergencyAssignRequest,
  EmergencySaveRequest,
  EmergencyStatusRequest,
} from "../types/type/hospitalType/HospitalEmergency.type"

// CHANGED: loads what Emergency needs + actions shared by the list page and the case page
export const useHospitalEmergency = (onDone: (message: string) => void) => {
  const dispatch = useAppDispatch()

  // Cases + everything the form and card pick from
  useEffect(() => {
    dispatch(getEmergencyCasesThunk())
    dispatch(getBranchesThunk())
    dispatch(getDepartmentsThunk())
    dispatch(getWardsThunk())
    dispatch(getAmbulancesThunk())
  }, [dispatch])

  // true = saved (the list page closes the form)
  const saveCase = async (request: EmergencySaveRequest) => {
    const response = await dispatch(saveEmergencyCaseThunk(request))

    if (saveEmergencyCaseThunk.fulfilled.match(response)) {
      onDone(response.payload.message)
      if (request.values.ambulanceId) dispatch(getAmbulancesThunk()) // our ambulance is now on duty
      return true
    }

    toast.error(response.payload?.message ?? "Could not save the case.")
    return false
  }

  const assignCase = async (request: EmergencyAssignRequest) => {
    const response = await dispatch(assignEmergencyCaseThunk(request))

    if (assignEmergencyCaseThunk.fulfilled.match(response)) {
      onDone(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not assign.")
    }
  }

  const changeStatus = async (request: EmergencyStatusRequest) => {
    const response = await dispatch(changeEmergencyStatusThunk(request))

    if (changeEmergencyStatusThunk.fulfilled.match(response)) {
      onDone(response.payload.message)
      // CHANGED: discharge also changes the bed count
      if (request.body.status === "admitted" || request.body.status === "discharged") dispatch(getWardsThunk())
      if (!isActiveEmergency(request.body.status)) dispatch(getAmbulancesThunk()) // our ambulance is free again
    } else {
      toast.error(response.payload?.message ?? "Could not change the status.")
    }
  }

  return { saveCase, assignCase, changeStatus }
}
