import { useEffect } from "react"
import { useMap, useMapEvents } from "react-leaflet"
import type { MapFitProps } from "../../../types/interface/map.interface"

// CHANGED: new file - DEBUG ONLY. Logs map size / zoom / pins in the console. Remove when the map issue is fixed.

const MapDebug = ({ markers }: MapFitProps) => {
  const map = useMap()

  // 1. On mount: container size + zoom
  useEffect(() => {
    const el = map.getContainer()
    console.log("[MAP] mounted")
    console.log("[MAP] container size:", el.clientWidth, "x", el.clientHeight)
    console.log("[MAP] leaflet size:", map.getSize())
    console.log("[MAP] zoom:", map.getZoom(), "max:", map.getMaxZoom())
    console.log("[MAP] center:", map.getCenter())

    // 2. Check again after the layout settles
    const timer = setTimeout(() => {
      console.log("[MAP] after 300ms container:", el.clientWidth, "x", el.clientHeight)
      console.log("[MAP] after 300ms leaflet size:", map.getSize())
    }, 300)
    return () => clearTimeout(timer)
  }, [map])

  // 3. When the pins change
  useEffect(() => {
    console.log("[MAP] points count:", markers.length)
    console.log("[MAP] points:", markers.map((item) => ({ id: item.id, kind: item.kind, lat: item.lat, lng: item.lng })))
    const bad = markers.filter(
      (item) => item.lat == null || item.lng == null || isNaN(Number(item.lat)) || isNaN(Number(item.lng)),
    )
    if (bad.length) console.warn("[MAP] invalid coords:", bad)
  }, [markers])

  // 4. Log every zoom / move / resize
  useMapEvents({
    zoomend: () => console.log("[MAP] zoomend ->", map.getZoom()),
    moveend: () => console.log("[MAP] moveend ->", map.getCenter()),
    resize: () => console.log("[MAP] resize ->", map.getSize()),
  })

  return null
}

export default MapDebug
