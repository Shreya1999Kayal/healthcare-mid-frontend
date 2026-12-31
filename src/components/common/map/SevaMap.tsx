import { useEffect } from "react"
import L from "leaflet"
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet"
import MapDebug from "./MapDebug" // DEBUG - remove later
import { DEFAULT_MAP_CENTER, OSM_ATTRIBUTION, OSM_TILE_URL, mapPinIcons } from "./leafletSetup"
import type { MapFitProps, MapPickProps, SevaMapProps } from "../../../types/interface/map.interface"

// CHANGED: closest automatic zoom. Smaller number = more area (11 = whole town, 13 = nearby area, 16 = street)
const MAX_AUTO_ZOOM = 13

// CHANGED: new file - one map used everywhere (patient, hospital, driver, branch picker)

// Moves the map so every pin is visible.
// Runs only when a pin is added or removed (not on every 15s move, so the user's zoom stays).
const FitToMarkers = ({ markers }: MapFitProps) => {
  const map = useMap()
  const markerKey = markers.map((item) => item.id).join(",")

  useEffect(() => {
    if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], MAX_AUTO_ZOOM) // CHANGED: was 14
    }
    if (markers.length > 1) {
      const points = markers.map((item) => [item.lat, item.lng] as [number, number])
      // CHANGED: maxZoom added, because pins at the same place zoomed in to the maximum
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: MAX_AUTO_ZOOM })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when pins are added / removed
  }, [map, markerKey])

  return null
}

// Click on the map -> new point (Branch form)
const PickOnClick = ({ onPick }: MapPickProps) => {
  useMapEvents({
    click: (event) => onPick({ lat: event.latlng.lat, lng: event.latlng.lng }),
  })
  return null
}

const SevaMap = ({ markers, heightClass = "h-72", onPick }: SevaMapProps) => {
  return (
    // relative z-0 keeps Leaflet's layers under dialogs / sidebar
    <div className={`relative z-0 w-full overflow-hidden rounded-xl border border-gray-200 ${heightClass}`}>
      <MapContainer center={DEFAULT_MAP_CENTER} zoom={5} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          url={OSM_TILE_URL}
          attribution={OSM_ATTRIBUTION}
          eventHandlers={{
            tileerror: (event) => console.error("[MAP] tile error", event),
            load: () => console.log("[MAP] tiles loaded"),
          }}
        />

        {markers.map((item) => (
          <Marker key={item.id} position={[item.lat, item.lng]} icon={mapPinIcons[item.kind]}>
            {item.popup && <Popup>{item.popup}</Popup>}
          </Marker>
        ))}

        <FitToMarkers markers={markers} />
        <MapDebug markers={markers} /> {/* DEBUG - remove later */}
        {onPick && <PickOnClick onPick={onPick} />}
      </MapContainer>
    </div>
  )
}

export default SevaMap
