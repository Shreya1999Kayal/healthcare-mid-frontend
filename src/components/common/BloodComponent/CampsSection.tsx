import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { campViews } from "../../../constants/public/bloods.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { donorPath } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import { handleAuthOpenDialog } from "../../../store/slice/auth.slice"
import {
  closePublicCampDetails,
  getPublicCampDetailsThunk,
  getPublicCampsThunk,
  setPublicCampView,
} from "../../../store/slice/publicCamp.slice"
import CampCard from "./CampCard"
import CampDetailsModal from "./CampDetailsModal"
import SwitchTabs from "./SwitchTabs"

// CHANGED: real camps from the API - useState and mock bloodCamps removed
const CampsSection = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { camps, view, details, isLoading, isError } = useAppSelector((state) => state.publicCamp)
  const { user } = useAppSelector((state) => state.auth)

  useEffect(() => {
    dispatch(getPublicCampsThunk(view))
  }, [dispatch, view])

  const openDetails = async (id: string) => {
    const response = await dispatch(getPublicCampDetailsThunk(id))
    if (getPublicCampDetailsThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not load the camp.")
    }
  }

  // CHANGED: /signup does not exist -> login dialog, or the donor's own Camp invites page
  const register = () => {
    if (user) {
      navigate(donorPath("camp-invites", user.id))
      return
    }
    dispatch(handleAuthOpenDialog())
  }
  const canRegister = !user || user.role === "donor"

  return (
    <div className="flex flex-col gap-6">
      <SwitchTabs options={campViews} value={view} onChange={(value) => dispatch(setPublicCampView(value))} />

      {isError ? (
        <p className="rounded-2xl bg-white p-8 text-center text-red-600">{isError}</p>
      ) : camps.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-medical-muted">
          {isLoading ? "Loading camps..." : view === "upcoming" ? "No upcoming camps right now." : "No past camps yet."}
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {camps.map((camp) => (
            <CampCard key={camp.id} camp={camp} onViewDetails={openDetails} onRegister={canRegister ? register : undefined} />
          ))}
        </div>
      )}

      {details && <CampDetailsModal details={details} onClose={() => dispatch(closePublicCampDetails())} />}
    </div>
  )
}

export default CampsSection
