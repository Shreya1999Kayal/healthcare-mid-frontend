import { useEffect, useRef } from "react"
import { toast } from "sonner"
import { useAppDispatch, useAppSelector } from "./useRedux"
import { startWatchLocation } from "../services/helper/common/location.helper"
import { PATIENT_LIVE_SHARE_MS } from "../constants/patientConstants/patientEmergencyRequest.constants"
import {
  setPatientLocation,
  stopLiveShare,
  updateEmergencyRequestLocationThunk,
} from "../store/slice/patientEmergencyRequest.slice"

// CHANGED: new file - "Share live location" with the hospital.
// GPS is on only while liveShareRequestId is set; turns off on Stop, request closed or page closed.
export const usePatientLiveShare = () => {
  const dispatch = useAppDispatch()
  const liveShareRequestId = useAppSelector((state) => state.patientEmergencyRequest.liveShareRequestId)
  const lastSentRef = useRef(0) // time of the last update (useRef: changing it does not re-render)

  useEffect(() => {
    if (!liveShareRequestId) return

    lastSentRef.current = 0 // first point is sent at once

    const stopWatch = startWatchLocation(
      (point) => {
        dispatch(setPatientLocation(point)) // my 📍 on the map moves
        if (Date.now() - lastSentRef.current < PATIENT_LIVE_SHARE_MS) return // max one API call every 30s
        lastSentRef.current = Date.now()
        dispatch(updateEmergencyRequestLocationThunk({ id: liveShareRequestId, ...point }))
      },
      (message) => {
        toast.error(message)
        dispatch(stopLiveShare())
      },
    )

    return stopWatch
  }, [dispatch, liveShareRequestId])
}
