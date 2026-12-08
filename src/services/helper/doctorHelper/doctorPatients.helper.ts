import { ALL_CHAMBERS } from "../../../constants/doctorConstants/doctorDashboard.constants"
import type { DoctorPatientRow } from "../../../types/type/doctorType/DoctorPatients.type"

// Topbar chamber + search by name, email or phone
export const filterPatients = (patients: DoctorPatientRow[], chamberId: string, query: string) => {
  const term = query.trim().toLowerCase()

  return patients.filter((patient) => {
    const chamberOk = chamberId === ALL_CHAMBERS || patient.chambers.some((chamber) => chamber.id === chamberId)
    const searchOk =
      !term ||
      patient.name.toLowerCase().includes(term) ||
      patient.email.toLowerCase().includes(term) ||
      patient.phone.includes(term)
    return chamberOk && searchOk
  })
}

// "2026-11-19" or ISO date -> "19 Nov 2026"
export const formatDate = (value: string) => {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
}

export const showValue = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === "" ? "—" : String(value)