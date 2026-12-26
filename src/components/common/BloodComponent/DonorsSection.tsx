import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ALL_GROUPS, bloodGroups } from "../../../constants/public/bloods.constants"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { patientPath } from "../../../services/helper/patientHelper/patientDashboard.helper"
import { handleAuthOpenDialog } from "../../../store/slice/auth.slice"
import { getPublicDonorsThunk, setPublicDonorGroup } from "../../../store/slice/publicBlood.slice"
import DonorCard from "./DonorCard"

// CHANGED: real donors from the API - useState and mock donorsList removed
const DonorsSection = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { donors, donorGroup, isDonorsLoading, donorsError } = useAppSelector((state) => state.publicBlood)
  const { user } = useAppSelector((state) => state.auth)

  useEffect(() => {
    dispatch(getPublicDonorsThunk(donorGroup))
  }, [dispatch, donorGroup])

  // CHANGED: /login does not exist -> login dialog, or the patient's own Blood requests page
  const contact = () => {
    if (user) {
      navigate(patientPath("bloodRequests", user.id))
      return
    }
    dispatch(handleAuthOpenDialog())
  }
  const canContact = !user || user.role === "patient"

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap gap-2">
          {[ALL_GROUPS, ...bloodGroups].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => dispatch(setPublicDonorGroup(item))}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                item === donorGroup
                  ? "border-medical-primary bg-medical-bg-soft text-medical-primary-dark"
                  : "border-medical-border bg-white text-medical-navy hover:bg-medical-bg-soft/50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-medical-muted">
          Showing {donors.length} eligible donors. Donors who gave blood in the last 90 days are not listed.
        </p>
      </div>

      {donorsError ? (
        <p className="rounded-2xl bg-white p-8 text-center text-red-600">{donorsError}</p>
      ) : donors.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-medical-muted">
          {isDonorsLoading ? "Loading donors..." : "No eligible donors found for this blood group right now."}
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {donors.map((donor) => (
            <DonorCard
              key={donor.id}
              donor={donor}
              buttonLabel={user ? "Request blood" : "Login to contact"}
              onContact={canContact ? contact : undefined}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default DonorsSection
