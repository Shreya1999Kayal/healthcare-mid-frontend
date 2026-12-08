import { HOSPITAL_BASE_PATH } from "../../../constants/hospitalConstants/hospitalDashboard.constants"
import { getHospitalTodayIso } from "./hospitalAppointment.helper" // CHANGED: real today's date
import { isActiveEmergency } from "./hospitalEmergency.helper" // CHANGED: same rule as the Emergency page
import type { HospitalWard } from "../../../types/type/hospitalType/HospitalBed.type" // CHANGED
import type { AmbulanceVehicle } from "../../../types/type/hospitalType/HospitalAmbulance.type" // CHANGED
import type { HospitalApiAppointment } from "../../../types/type/hospitalType/HospitalAppointment.type" // CHANGED
import type { EmergencyCase } from "../../../types/type/hospitalType/HospitalEmergency.type" // CHANGED

// ("beds", "h1") -> "/hospitalDashboard/beds/h1"
export const hospitalPath = (section: string, hospitalId: string) => `${HOSPITAL_BASE_PATH}/${section}/${hospitalId}`

// "/hospitalDashboard/beds/h1" -> "beds"
export const getHospitalSection = (pathname: string) => pathname.split("/")[2] ?? ""

// "2026-11-21" -> "21 Nov 2026"
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// "2026-11-21" -> "21 Nov 2026"
export const formatIsoDate = (iso: string) => {
  const [year, month, day] = iso.split("-")
  return `${day} ${months[Number(month) - 1]} ${year}`
}

// "Seva City Hospital" -> "SC"
export const getHospitalInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase()

// CHANGED: bed counts from the real wards (replaces the mock hospitalBeds math)
export const getBedCounts = (wards: HospitalWard[]) => {
  const totalBeds = wards.reduce((sum, ward) => sum + ward.total, 0)
  const freeBeds = wards.reduce((sum, ward) => sum + (ward.total - ward.occupied), 0)

  const icuWards = wards.filter((ward) => ward.category === "icu")
  const icuTotal = icuWards.reduce((sum, ward) => sum + ward.total, 0)
  const icuFree = icuWards.reduce((sum, ward) => sum + (ward.total - ward.occupied), 0)

  return { totalBeds, freeBeds, icuTotal, icuFree }
}

// CHANGED: free / total ambulances from the API list
export const getAmbulanceCounts = (ambulances: AmbulanceVehicle[]) => {
  const free = ambulances.filter((ambulance) => ambulance.status === "available").length
  return { free, total: ambulances.length }
}

// CHANGED: cases still open (not discharged / closed)
export const getActiveEmergencyCount = (cases: EmergencyCase[]) =>
  cases.filter((item) => isActiveEmergency(item.status)).length

// CHANGED: today's bookings, cancelled ones left out
export const getTodayAppointments = (appointments: HospitalApiAppointment[]) => {
  const today = getHospitalTodayIso()
  return appointments.filter((item) => item.date === today && item.status !== "cancelled")
}
