import { useEffect } from "react"
import { Link, useOutletContext } from "react-router-dom"
import { Phone } from "lucide-react"
import PatientAvatar from "../../components/patient/PatientAvatar"
import {
  patientCardClass,
  patientDangerButtonClass,
  patientOutlineButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { patientFavoriteTabs } from "../../constants/patientConstants/patientCare.constants"
import { patientPath } from "../../services/helper/patientHelper/patientDashboard.helper"
import { filterFavorites } from "../../services/helper/patientHelper/patientCare.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getMyFavoritesThunk, removeFavoriteThunk, setFavoriteFilter } from "../../store/slice/patientFavorite.slice"
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientFavorite } from "../../types/type/patientType/PatientCare.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

// CHANGED: API + Redux (no useState, no mock list)
const Favorites = () => {
  const { patient } = useOutletContext<PatientOutletContext>() // only for the patient id in links
  const dispatch = useAppDispatch()
  const { favorites, favoriteFilter, isLoading, error } = useAppSelector((state) => state.patientFavorite)

  useEffect(() => {
    dispatch(getMyFavoritesThunk())
  }, [dispatch])

  const shownFavorites = filterFavorites(favorites, favoriteFilter)

  // CHANGED: links open the patient details pages
  const getAction = (item: PatientFavorite) => {
    if (item.favoriteType === "doctor") {
      return { label: "Book", to: `${patientPath("findDoctors", patient.id)}/doctor/${item.itemId}` }
    }
    return { label: "View hospital", to: `${patientPath("findHospitals", patient.id)}/hospital/${item.itemId}` }
  }

  const remove = async (item: PatientFavorite) => { // CHANGED: async, waits for the answer
    if (!(await confirmAction(`Remove ${item.name} from saved?`))) return // CHANGED: themed dialog
    dispatch(removeFavoriteThunk({ id: item.id, itemId: item.itemId }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Saved</h1>
        <p className="text-sm text-patient-muted">Doctors and hospitals you saved.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {patientFavoriteTabs.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setFavoriteFilter(option.value))}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              favoriteFilter === option.value
                ? "bg-patient-primary text-white"
                : "border border-patient-border bg-white text-patient-navy hover:bg-patient-bg"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-sm text-patient-muted">Loading saved items...</p>}

      {!isLoading && error && <p className={`${patientCardClass} text-center text-sm text-red-600`}>{error}</p>}

      {!isLoading && !error && shownFavorites.length === 0 && (
        <p className={`${patientCardClass} text-center text-sm text-patient-muted`}>
          Nothing saved here. Use the heart button in Find doctors or Find hospitals.
        </p>
      )}

      {!isLoading && !error && shownFavorites.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {shownFavorites.map((item) => {
            const action = getAction(item)

            return (
              <article key={item.id} className={`${patientCardClass} flex flex-col gap-3`}>
                <div className="flex items-center gap-3">
                  {item.photo ? (
                    <img
                      loading="lazy" // CHANGED
                      src={item.photo}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <PatientAvatar name={item.name} className="h-12 w-12" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-bold text-patient-navy">
                      {item.favoriteType === "doctor" ? `Dr. ${item.name}` : item.name}
                    </p>
                    <p className="truncate text-sm text-patient-muted">{item.detail}</p>
                  </div>
                </div>

                {/* CHANGED: doctor phone only when the doctor allows it */}
                {item.phone && (
                  <a href={`tel:${item.phone}`} className="flex items-center gap-2 text-sm font-semibold text-patient-primary-dark">
                    <Phone size={16} /> {item.phone}
                  </a>
                )}

                <div className="flex flex-wrap gap-2">
                  <Link to={action.to} className={patientOutlineButtonClass}>
                    {action.label}
                  </Link>
                  <button type="button" onClick={() => remove(item)} className={patientDangerButtonClass}>
                    Remove
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Favorites
