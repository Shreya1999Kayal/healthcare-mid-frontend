import { ALL_GROUPS } from "../../../../constants/public/bloods.constants"
import type {
  CampDonorFilter,
  CampDonorRow,
  CampDonorTypeFilter,
  CampOutsiderErrors,
  CampOutsiderValues,
} from "../../../../types/type/blood/campType/CampDonor.type"

// CHANGED: 90-day maths moved to the backend; only search / filter / form checks here

export const searchCampDonors = (rows: CampDonorRow[], search: string, group: string, type: CampDonorTypeFilter) => {
  const text = search.trim().toLowerCase()
  return rows.filter((row) => {
    const matchesText =
      text === "" ||
      row.name.toLowerCase().includes(text) ||
      row.city.toLowerCase().includes(text) ||
      row.phone.includes(text)
    const matchesGroup = group === ALL_GROUPS || row.bloodGroup === group
    const matchesType = type === "all" || row.donorType === type
    return matchesText && matchesGroup && matchesType
  })
}

export const filterCampDonors = (rows: CampDonorRow[], filter: CampDonorFilter) => {
  if (filter === "all") return rows
  return rows.filter((row) => row.status === filter)
}

// Mark status only on / after the camp day, and only before the final step
export const canMarkCampDonor = (row: CampDonorRow) => {
  // CHANGED: + collectionLocked
  return !row.collectionLocked && !row.campCancelled && row.campView !== "upcoming" && (row.status === "registered" || row.status === "attended")
}

// CHANGED: units can be corrected until the hand over
export const canChangeCampDonorUnits = (row: CampDonorRow) => row.status === "donated" && !row.collectionLocked

export const canRemoveCampDonor = (row: CampDonorRow) => row.status === "invited" || row.status === "registered"

export const validateCampOutsider = (values: CampOutsiderValues): CampOutsiderErrors => {
  const errors: CampOutsiderErrors = {}
  if (values.name.trim().length < 2) errors.name = "Name must be at least 2 characters"
  if (!/^\d{10}$/.test(values.phone)) errors.phone = "Phone number must be exactly 10 digits"
  if (!values.bloodGroup) errors.bloodGroup = "Choose a blood group"
  const age = Number(values.age)
  if (!/^\d+$/.test(values.age) || age < 18 || age > 65) errors.age = "Age must be 18-65"
  if (!values.gender) errors.gender = "Choose a gender"
  return errors
}
