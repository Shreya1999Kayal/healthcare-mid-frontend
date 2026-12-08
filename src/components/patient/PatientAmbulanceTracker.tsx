import { TriangleAlert } from "lucide-react"
import SevaMap from "../common/map/SevaMap"
import { formatClock, makeMarker } from "../../services/helper/common/map.helper"
import type { PatientRequestItemProps } from "../../types/interface/patientInterface/PatientEmergencyRequest.interface"

// CHANGED: new file - live ambulance for an accepted ambulance request
const PatientAmbulanceTracker = ({ request }: PatientRequestItemProps) => {
  const vehicleNo = request.ambulance ? request.ambulance.vehicleNo : "Ambulance"
  const hasStarted = request.ambulanceLat !== null
  const goingToHospital = request.tripPhase === "to-hospital"

  const markers = [
    ...makeMarker("me", "patient", request.lat, request.lng, "You"),
    ...makeMarker("ambulance", "ambulance", request.ambulanceLat, request.ambulanceLng, vehicleNo),
    ...makeMarker("er", "hospital", request.branchLat, request.branchLng, request.branchName),
  ]

  let statusText = `${vehicleNo} is assigned. Waiting for the driver to start...`
  if (hasStarted && !goingToHospital) {
    statusText =
      request.distanceKm !== null ? `🚑 ${request.distanceKm} km away · about ${request.etaMinutesLeft} min` : "🚑 Ambulance is on the way"
  }
  if (hasStarted && goingToHospital) {
    statusText = `On the way to ${request.branchName}` + (request.etaMinutesLeft !== null ? ` · about ${request.etaMinutesLeft} min` : "")
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-base font-bold text-patient-navy">{statusText}</p>

      {request.isSignalLost && (
        <p className="flex items-center gap-2 rounded-md bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
          <TriangleAlert size={14} /> Ambulance location not updated since {formatClock(request.ambulanceUpdatedAt)}.
        </p>
      )}

      {request.ambulance && (
        <p className="text-sm text-patient-muted">
          {request.ambulance.vehicleNo} · Driver {request.ambulance.driver} ·{" "}
          <a href={`tel:${request.ambulance.driverPhone}`} className="font-semibold text-patient-primary">
            {request.ambulance.driverPhone}
          </a>
        </p>
      )}

      {markers.length > 0 && <SevaMap markers={markers} heightClass="h-56" />}

      <p className="text-xs text-patient-muted">Time is approximate (straight-line distance). Updates every 15 seconds.</p>
    </div>
  )
}

export default PatientAmbulanceTracker
