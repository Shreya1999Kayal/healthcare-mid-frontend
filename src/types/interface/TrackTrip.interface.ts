import type { ApiTrackTrip } from "../type/TrackTrip.type"

// CHANGED: new file
export interface TrackState {
  trip: ApiTrackTrip | null
  isLoading: boolean
  error: string | null
  isClosed: boolean // link finished / cancelled / wrong
  isTracking: boolean // "Start trip" is on
  lastSentAt: string | null
  gpsError: string
}
