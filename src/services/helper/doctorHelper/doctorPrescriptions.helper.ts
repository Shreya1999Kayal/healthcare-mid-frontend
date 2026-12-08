import { ALL_CHAMBERS } from "../../../constants/doctorConstants/doctorDashboard.constants"
import type { DoctorPrescription } from "../../../types/type/doctorType/DoctorPrescriptions.type"

// CHANGED: works on API data
export const searchPrescriptions = (prescriptions: DoctorPrescription[], query: string) => {
  const term = query.trim().toLowerCase()
  if (!term) return prescriptions
  return prescriptions.filter((prescription) => (prescription.patient?.name || "").toLowerCase().includes(term))
}

// Topbar chamber select
export const filterPrescriptionsByChamber = (prescriptions: DoctorPrescription[], chamberId: string) =>
  chamberId === ALL_CHAMBERS
    ? prescriptions
    : prescriptions.filter((prescription) => String(prescription.chamber?.id) === chamberId)