import { Heart } from "lucide-react"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { addFavoriteThunk, removeFavoriteThunk } from "../../store/slice/patientFavorite.slice"
import { findSavedId } from "../../services/helper/patientHelper/patientCare.helper"
import type { PatientSaveButtonProps } from "../../types/interface/patientInterface/PatientFavorite.interface"

// CHANGED: new file, heart button on doctor / hospital cards and details pages
const PatientSaveButton = ({ favoriteType, itemId }: PatientSaveButtonProps) => {
  const dispatch = useAppDispatch()
  const { savedIds, savingItemId } = useAppSelector((state) => state.patientFavorite)

  const saved = findSavedId(savedIds, favoriteType, itemId)
  const isSaving = savingItemId === itemId

  const toggle = () => {
    if (saved) {
      dispatch(removeFavoriteThunk({ id: saved.id, itemId: itemId }))
    } else {
      dispatch(addFavoriteThunk({ favoriteType: favoriteType, itemId: itemId }))
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isSaving}
      title={saved ? "Remove from saved" : "Save"}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-patient-border bg-white hover:bg-patient-bg disabled:opacity-50"
    >
      <Heart size={18} className={saved ? "fill-red-500 text-red-500" : "text-patient-muted"} />
    </button>
  )
}

export default PatientSaveButton
