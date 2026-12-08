import type {
  PatientFavorite,
  PatientFavoriteFilter,
  PatientFavoriteType,
  PatientSavedId,
} from "../../type/patientType/PatientCare.type"

// CHANGED: new file, Saved state (everything in Redux, no useState)
export interface PatientFavoriteState {
  favorites: PatientFavorite[] // Saved page
  savedIds: PatientSavedId[] // heart buttons
  favoriteFilter: PatientFavoriteFilter
  isLoading: boolean
  error: string | null
  savingItemId: string // heart that is waiting for the API ("" = none)
}

export interface PatientSaveButtonProps {
  favoriteType: PatientFavoriteType
  itemId: string
}
