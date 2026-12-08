import L from "leaflet"
import type { MapPinKind } from "../../../types/type/map.type"

// CHANGED: new file - emoji pins (no image files, so Vite's broken marker-icon problem never happens)

const makeEmojiIcon = (emoji: string) =>
  L.divIcon({
    html: `<span style="font-size:28px;line-height:1">${emoji}</span>`,
    className: "", // removes Leaflet's white square behind the pin
    iconSize: [28, 28],
    iconAnchor: [14, 28], // bottom middle of the emoji sits on the point
    popupAnchor: [0, -28],
  })

export const mapPinIcons: Record<MapPinKind, L.DivIcon> = {
  patient: makeEmojiIcon("📍"),
  ambulance: makeEmojiIcon("🚑"),
  hospital: makeEmojiIcon("🏥"),
}

export const DEFAULT_MAP_CENTER: [number, number] = [20.5937, 78.9629] // middle of India (no pins yet)
export const OSM_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
export const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
