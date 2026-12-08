import type { ReactNode } from "react"

// CHANGED: new file, map + location types

export type LatLng = {
  lat: number
  lng: number
}

// What getCurrentLocation gives back (location null = failed, error says why)
export type LocationResult = {
  location: LatLng | null
  error: string
}

export type MapPinKind = "patient" | "ambulance" | "hospital"

export type MapMarker = {
  id: string
  kind: MapPinKind
  lat: number
  lng: number
  popup?: ReactNode
}
