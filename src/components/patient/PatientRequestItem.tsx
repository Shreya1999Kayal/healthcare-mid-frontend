import { toast } from "sonner"
import { Navigation, Radio } from "lucide-react"
import PatientAmbulanceTracker from "./PatientAmbulanceTracker"
import { patientDangerButtonClass, patientOutlineButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import {
  emergencyRequestStatusClass,
  emergencyRequestStatusLabel,
  emergencyRequestTypeLabel,
} from "../../constants/patientConstants/patientEmergencyRequest.constants"
import { getBedCategoryLabel } from "../../services/helper/patientHelper/patientEmergency.helper"
import { formatClock, getDirectionsLink } from "../../services/helper/common/map.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { cancelEmergencyRequestThunk, startLiveShare, stopLiveShare } from "../../store/slice/patientEmergencyRequest.slice"
import type { PatientRequestItemProps } from "../../types/interface/patientInterface/PatientEmergencyRequest.interface"

// CHANGED: new file - one open request (status, ambulance tracker, live share, cancel)
const smallButton = "px-3 py-1.5 text-xs"

const PatientRequestItem = ({ request }: PatientRequestItemProps) => {
  const dispatch = useAppDispatch()
  const liveShareRequestId = useAppSelector((state) => state.patientEmergencyRequest.liveShareRequestId)
  const isSharing = liveShareRequestId === request.id
  const isAccepted = request.status === "accepted"

  const cancel = async () => {
    const response = await dispatch(cancelEmergencyRequestThunk(request.id))
    if (cancelEmergencyRequestThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not cancel.")
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-patient-border p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-patient-navy">{emergencyRequestTypeLabel[request.type]}</p>
          <p className="text-xs text-patient-muted">
            {request.branchName} · sent {formatClock(request.createdAt)}
          </p>
        </div>
        <span className={emergencyRequestStatusClass[request.status]}>{emergencyRequestStatusLabel[request.status]}</span>
      </div>

      {request.status === "pending" && <p className="text-sm text-patient-muted">Waiting for the hospital to reply...</p>}

      {isAccepted && request.type === "bed" && (
        <p className="text-sm font-semibold text-green-700">
          {getBedCategoryLabel(request.bedCategory)} bed in {request.wardName} held till {formatClock(request.expiresAt)}
        </p>
      )}

      {isAccepted && request.type === "arrival" && (
        <p className="text-sm font-semibold text-green-700">The ER knows you are coming and is getting ready.</p>
      )}

      {request.hospitalNote && <p className="text-sm text-patient-muted">Hospital: {request.hospitalNote}</p>}

      {isAccepted && request.type === "ambulance" && <PatientAmbulanceTracker request={request} />}

      <div className="flex flex-wrap gap-2">
        <a
          href={getDirectionsLink(request.branchLat, request.branchLng, request.branchAddress)}
          target="_blank"
          rel="noreferrer"
          className={`${patientOutlineButtonClass} ${smallButton}`}
        >
          <Navigation size={14} /> Directions
        </a>

        <button
          type="button"
          onClick={() => dispatch(isSharing ? stopLiveShare() : startLiveShare(request.id))}
          className={`${patientOutlineButtonClass} ${smallButton} ${isSharing ? "border-green-400 text-green-700" : ""}`}
        >
          <Radio size={14} /> {isSharing ? "Stop live location" : "Share live location"}
        </button>

        <button type="button" onClick={cancel} className={`${patientDangerButtonClass} ${smallButton}`}>
          Cancel request
        </button>
      </div>

      {isSharing && <p className="text-xs text-green-700">Your location is going to the hospital. Keep this page open.</p>}
    </div>
  )
}

export default PatientRequestItem
