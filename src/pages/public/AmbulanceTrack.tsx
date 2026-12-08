import { useEffect, useRef } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"
import { MapPin, Navigation, Phone, Play, Square, UserCheck } from "lucide-react"
import SevaMap from "../../components/common/map/SevaMap"
import { TRACK_SEND_EVERY_MS } from "../../constants/track.constants"
import { startWatchLocation } from "../../services/helper/common/location.helper"
import { formatClock, getDirectionsLink, makeMarker } from "../../services/helper/common/map.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  getTrackTripThunk,
  markTrackPickedUpThunk,
  sendTrackLocationThunk,
  setTrackGpsError,
  setTracking,
} from "../../store/slice/track.slice"

// CHANGED: new file - public page the ambulance driver opens from WhatsApp (no login, mobile first)
const AmbulanceTrack = () => {
  const { token = "" } = useParams()
  const dispatch = useAppDispatch()
  const { trip, isLoading, isClosed, error, isTracking, lastSentAt, gpsError } = useAppSelector((state) => state.track)
  const lastSentRef = useRef(0) // time of the last send (useRef: changing it does not re-render)

  useEffect(() => {
    dispatch(getTrackTripThunk(token))
  }, [dispatch, token])

  // GPS on while "Start trip" is on. Stops on Stop, when the trip is closed, or when the page closes.
  useEffect(() => {
    if (!isTracking || isClosed) return

    lastSentRef.current = 0 // first point is sent at once

    const stopWatch = startWatchLocation(
      (point) => {
        if (Date.now() - lastSentRef.current < TRACK_SEND_EVERY_MS) return // max one send every 15s
        lastSentRef.current = Date.now()
        dispatch(sendTrackLocationThunk({ token, ...point }))
      },
      (message) => {
        dispatch(setTrackGpsError(message))
        dispatch(setTracking(false))
      },
    )

    return stopWatch
  }, [dispatch, token, isTracking, isClosed])

  const pickedUp = async () => {
    const response = await dispatch(markTrackPickedUpThunk(token))
    if (markTrackPickedUpThunk.fulfilled.match(response)) toast.success("Marked as picked up. Now go to the hospital.")
    else toast.error(response.payload?.message ?? "Could not update.")
  }

  if (isLoading && !trip) {
    return <p className="p-6 text-center text-sm text-gray-500">Opening trip...</p>
  }

  if (isClosed || !trip) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-2 p-6 text-center">
        <h1 className="text-xl font-bold text-gray-800">Trip closed</h1>
        <p className="text-sm text-gray-500">{error ?? "This trip is finished or the link is not valid."}</p>
      </div>
    )
  }

  const goingToHospital = trip.tripPhase === "to-hospital"
  const targetLink = goingToHospital
    ? getDirectionsLink(trip.branchLat, trip.branchLng, trip.branchAddress)
    : getDirectionsLink(trip.pickupLat, trip.pickupLng, "")

  const markers = [
    ...makeMarker("patient", "patient", trip.pickupLat, trip.pickupLng, trip.patientName),
    ...makeMarker("ambulance", "ambulance", trip.ambulanceLat, trip.ambulanceLng, "You"),
    ...makeMarker("er", "hospital", trip.branchLat, trip.branchLng, trip.branchName),
  ]

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col gap-4 bg-gray-50 p-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">🚑 {trip.vehicleNo}</h1>
        <p className="text-sm text-gray-500">{trip.hospitalName}</p>
      </div>

      {/* where to go now */}
      <div className="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase text-gray-500">{goingToHospital ? "Go to hospital" : "Pick up patient"}</p>
        {goingToHospital ? (
          <>
            <p className="font-bold text-gray-900">{trip.branchName}</p>
            <p className="text-sm text-gray-600">{trip.branchAddress}</p>
          </>
        ) : (
          <>
            <p className="font-bold text-gray-900">{trip.patientName}</p>
            {trip.note && <p className="text-sm text-gray-600">{trip.note}</p>}
            <a href={`tel:${trip.patientPhone}`} className="flex items-center gap-1 text-sm font-semibold text-blue-600">
              <Phone size={14} /> {trip.patientPhone}
            </a>
          </>
        )}
        {trip.distanceKm !== null && (
          <p className="flex items-center gap-1 text-sm font-semibold text-gray-800">
            <MapPin size={14} /> {trip.distanceKm} km · about {trip.etaMinutesLeft} min
          </p>
        )}
        <a
          href={targetLink}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Navigation size={16} /> Navigate
        </a>
      </div>

      {markers.length > 0 && <SevaMap markers={markers} heightClass="h-64" />}

      {/* sharing */}
      <div className="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-sm">
        {isTracking ? (
          <button
            type="button"
            onClick={() => dispatch(setTracking(false))}
            className="flex items-center justify-center gap-2 rounded-md bg-gray-800 px-4 py-3 text-sm font-semibold text-white"
          >
            <Square size={16} /> Stop sharing location
          </button>
        ) : (
          <button
            type="button"
            onClick={() => dispatch(setTracking(true))}
            className="flex items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-3 text-sm font-semibold text-white"
          >
            <Play size={16} /> {trip.tripStartedAt ? "Resume sharing location" : "Start trip"}
          </button>
        )}

        <p className="text-xs text-gray-500">
          {isTracking
            ? `Sharing location${lastSentAt ? `, last sent ${formatClock(lastSentAt)}` : "..."}`
            : "Location is not being shared."}
        </p>
        {gpsError && <p className="text-xs font-semibold text-red-600">{gpsError}</p>}

        {!goingToHospital && trip.tripStartedAt && (
          <button
            type="button"
            onClick={pickedUp}
            className="flex items-center justify-center gap-2 rounded-md border border-green-600 px-4 py-2.5 text-sm font-semibold text-green-700"
          >
            <UserCheck size={16} /> Patient picked up
          </button>
        )}
      </div>

      <p className="text-center text-xs text-gray-500">Keep this page open during the trip. Closing it stops the location.</p>
    </div>
  )
}

export default AmbulanceTrack
