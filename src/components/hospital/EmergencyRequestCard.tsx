import { toast } from "sonner"
import { Copy, MessageCircle } from "lucide-react"
import SevaMap from "../common/map/SevaMap"
import {
  emergencyRequestStatusClass,
  emergencyRequestStatusLabel,
  emergencyRequestTypeLabel,
} from "../../constants/patientConstants/patientEmergencyRequest.constants"
import { getBedCategoryLabel } from "../../services/helper/patientHelper/patientEmergency.helper"
import { formatClock, getWhatsappLink, makeMarker } from "../../services/helper/common/map.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getAmbulancesThunk, getEmergencyCasesThunk, getWardsThunk } from "../../store/slice/hospital.slice" // CHANGED: + cases
import {
  changeHospitalEmergencyRequestStatusThunk,
  openAcceptDialog,
} from "../../store/slice/hospitalEmergencyRequest.slice"
import type { EmergencyRequestCardProps } from "../../types/interface/hospitalInterface/HospitalEmergencyRequest.interface"

// CHANGED: new file - one patient request on the hospital Emergency page
const buttonClass = "rounded-md px-3 py-1.5 text-xs font-semibold disabled:opacity-50"

const EmergencyRequestCard = ({ request }: EmergencyRequestCardProps) => {
  const dispatch = useAppDispatch()
  const isSaving = useAppSelector((state) => state.hospitalEmergencyRequest.isSaving)
  const isAccepted = request.status === "accepted"

  const markers = [
    ...makeMarker("patient", "patient", request.lat, request.lng, request.patientName),
    ...makeMarker("ambulance", "ambulance", request.ambulanceLat, request.ambulanceLng, request.ambulance?.vehicleNo),
    ...makeMarker("er", "hospital", request.branchLat, request.branchLng, request.branchName),
  ]

  const patientDetails = [
    request.patientAge !== null ? `${request.patientAge} yrs` : "",
    request.patientGender,
    request.patientBloodGroup,
  ]
    .filter(Boolean)
    .join(" · ")

  // Reject / Complete (Accept opens the dialog)
  const changeStatus = async (status: "rejected" | "completed") => {
    const response = await dispatch(
      changeHospitalEmergencyRequestStatusThunk({ id: request.id, status, ambulanceId: "", wardId: "", hospitalNote: "" }),
    )
    if (changeHospitalEmergencyRequestStatusThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
      dispatch(getAmbulancesThunk()) // ambulance free again
      dispatch(getWardsThunk()) // held bed given back
      if (status === "completed") dispatch(getEmergencyCasesThunk()) // CHANGED: show the new card at once
    } else {
      toast.error(response.payload?.message ?? "Could not change the request.")
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(request.trackingLink)
      toast.success("Driver link copied")
    } catch {
      toast.error("Could not copy the link.")
    }
  }

  const driverMessage = `Seva ambulance trip for ${request.patientName}. Open this link and tap Start trip: ${request.trackingLink}`

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-hospital-border bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-hospital-navy">{emergencyRequestTypeLabel[request.type]}</p>
          <p className="text-xs text-hospital-muted">
            {request.branchName} · {formatClock(request.createdAt)}
          </p>
        </div>
        <span className={emergencyRequestStatusClass[request.status]}>{emergencyRequestStatusLabel[request.status]}</span>
      </div>

      <div className="text-sm text-hospital-navy">
        <p className="font-semibold">{request.patientName}</p>
        {patientDetails && <p className="text-xs text-hospital-muted">{patientDetails}</p>}
        <a href={`tel:${request.patientPhone}`} className="text-xs font-semibold text-hospital-primary">
          {request.patientPhone}
        </a>
      </div>

      {request.note && <p className="rounded-md bg-hospital-bg px-3 py-2 text-sm text-hospital-navy">{request.note}</p>}

      {request.type === "arrival" && request.etaMinutes !== null && (
        <p className="text-sm font-semibold text-hospital-navy">Reaching in about {request.etaMinutes} min</p>
      )}

      {request.type === "bed" && (
        <p className="text-sm text-hospital-navy">
          {getBedCategoryLabel(request.bedCategory)} bed
          {isAccepted && ` · ${request.wardName}, held till ${formatClock(request.expiresAt)}`}
        </p>
      )}

      {/* live ambulance */}
      {isAccepted && request.type === "ambulance" && (
        <p className="text-sm font-semibold text-hospital-navy">
          {request.ambulance?.vehicleNo}:{" "}
          {request.ambulanceLat === null
            ? "driver has not started yet"
            : request.tripPhase === "to-hospital"
              ? `patient picked up, about ${request.etaMinutesLeft ?? "?"} min to ER`
              : `${request.distanceKm ?? "?"} km from patient, about ${request.etaMinutesLeft ?? "?"} min`}
          {request.isSignalLost && <span className="text-amber-600"> (signal lost)</span>}
        </p>
      )}

      {markers.length > 0 && <SevaMap markers={markers} heightClass="h-48" />}
      {request.locationUpdatedAt && (
        <p className="text-xs text-hospital-muted">Patient location at {formatClock(request.locationUpdatedAt)}</p>
      )}

      {/* driver link (after accepting an ambulance) */}
      {request.trackingLink && (
        <div className="flex flex-col gap-2 rounded-md border border-dashed border-hospital-border p-3">
          <p className="text-xs font-semibold text-hospital-navy">Send this link to the driver</p>
          <p className="break-all text-xs text-hospital-muted">{request.trackingLink}</p>
          <div className="flex gap-2">
            <button type="button" onClick={copyLink} className={`${buttonClass} flex items-center gap-1 border border-hospital-border`}>
              <Copy size={13} /> Copy
            </button>
            {request.ambulance && (
              <a
                href={getWhatsappLink(driverMessage, request.ambulance.driverPhone)}
                target="_blank"
                rel="noreferrer"
                className={`${buttonClass} flex items-center gap-1 bg-green-600 text-white`}
              >
                <MessageCircle size={13} /> WhatsApp driver
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        {request.status === "pending" && (
          <>
            <button
              type="button"
              onClick={() => dispatch(openAcceptDialog(request.id))}
              disabled={isSaving}
              className={`${buttonClass} bg-hospital-primary text-white`}
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => changeStatus("rejected")}
              disabled={isSaving}
              className={`${buttonClass} border border-red-200 text-red-600`}
            >
              Reject
            </button>
          </>
        )}
        {isAccepted && (
          <button type="button" onClick={() => changeStatus("completed")} disabled={isSaving} className={`${buttonClass} bg-emerald-600 text-white`}>
            Patient reached
          </button>
        )}
      </div>
    </div>
  )
}

export default EmergencyRequestCard
