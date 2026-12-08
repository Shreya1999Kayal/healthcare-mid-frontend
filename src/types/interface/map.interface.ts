import type { LatLng, MapMarker } from "../type/map.type"

// CHANGED: new file
export interface SevaMapProps {
  markers: MapMarker[]
  heightClass?: string // Tailwind height, e.g. "h-72"
  onPick?: (point: LatLng) => void // given = clicking the map drops a pin
}

export interface MapFitProps {
  markers: MapMarker[]
}

export interface MapPickProps {
  onPick: (point: LatLng) => void
}
