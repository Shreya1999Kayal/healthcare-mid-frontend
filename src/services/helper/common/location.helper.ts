import type { LatLng, LocationResult } from "../../../types/type/map.type"

// CHANGED: new file - browser location (navigator.geolocation, no package)

const getLocationErrorText = (error: GeolocationPositionError) => {
  if (error.code === error.PERMISSION_DENIED) return "Location is blocked. Allow it from the icon on the left of the address bar."
  if (error.code === error.TIMEOUT) return "Finding your location took too long. Please try again."
  return "Could not find your location."
}

// One time (button click). getCurrentPosition uses callbacks, so it is wrapped in a Promise to use await.
// It never fails: on error, location is null and error says why.
export const getCurrentLocation = (): Promise<LocationResult> =>
  new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ location: null, error: "This browser can't share location." })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ location: { lat: position.coords.latitude, lng: position.coords.longitude }, error: "" }),
      (error) => resolve({ location: null, error: getLocationErrorText(error) }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    )
  })

// Keeps giving new points while the person moves. Returns a function that turns GPS off.
export const startWatchLocation = (onMove: (point: LatLng) => void, onError: (message: string) => void) => {
  if (!navigator.geolocation) {
    onError("This browser can't share location.")
    return () => {}
  }

  const watchId = navigator.geolocation.watchPosition(
    (position) => onMove({ lat: position.coords.latitude, lng: position.coords.longitude }),
    (error) => onError(getLocationErrorText(error)),
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 },
  )

  return () => navigator.geolocation.clearWatch(watchId)
}
