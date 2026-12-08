import type { ReactNode } from "react"
import type { MapMarker, MapPinKind } from "../../../types/type/map.type"

// CHANGED: new file - map pins + Google Maps / WhatsApp links

// One pin, or nothing when the point is not set (spread it into the markers array)
export const makeMarker = (
  id: string,
  kind: MapPinKind,
  lat: number | null | undefined,
  lng: number | null | undefined,
  popup?: ReactNode,
): MapMarker[] => {
  if (lat === null || lat === undefined || lng === null || lng === undefined) return []
  return [{ id, kind, lat, lng, popup }]
}

// Google Maps directions from "my location" to the point (opens the Maps app on phones).
// No pin -> uses the address. encodeURIComponent makes spaces / commas safe inside a link.
export const getDirectionsLink = (lat: number | null | undefined, lng: number | null | undefined, address: string) => {
  const destination = lat !== null && lat !== undefined && lng !== null && lng !== undefined ? `${lat},${lng}` : encodeURIComponent(address)
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`
}

// Link that shows one point (sent to family)
export const getMapPointLink = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`

// WhatsApp share. phone given = opens that chat (India +91), empty = user picks the contact
export const getWhatsappLink = (text: string, phone = "") => {
  const number = phone ? `91${phone}` : ""
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

// "10:45 pm" (empty when no time)
export const formatClock = (iso: string | null) => {
  if (!iso) return ""
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
}
