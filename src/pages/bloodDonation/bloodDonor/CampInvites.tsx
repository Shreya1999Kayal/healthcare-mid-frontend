import { useEffect } from "react"
import { CalendarDays, Clock, MapPin } from "lucide-react" // CHANGED: Clock
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { donorCardClass, donorOutlineButtonClass, donorPrimaryButtonClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { formatDonorDate } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import {
  getMyCampRegistrationsThunk,
  getUpcomingCampsThunk, // CHANGED
  leaveCampThunk, // CHANGED
  registerForCampThunk, // CHANGED
  respondToCampInviteThunk,
  setDonorCampInviteTab,
  type DonorCampInviteTab,
} from "../../../store/slice/donorCampInvite.slice"
import type { DonorCampRegistration } from "../../../types/type/blood/donorType/DonorCampInvite.type"

// CHANGED: "Find camps" tab, "Accepted" -> "Joined" (invites accepted + self sign-ups)
const tabs: { value: DonorCampInviteTab; label: string }[] = [
  { value: "find", label: "Find camps" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Joined" },
  { value: "declined", label: "Declined" },
  { value: "expired", label: "Expired" },
]

const getInviteTab = (registration: DonorCampRegistration): DonorCampInviteTab | null => {
  if (registration.status === "invited") {
    return registration.campView === "past" || registration.campCancelled ? "expired" : "pending"
  }
  if (registration.status === "declined") return "declined"
  if (["registered", "attended", "donated", "deferred"].includes(registration.status)) return "accepted"
  return null
}

// CHANGED: show where the registration came from
const sourceLabel = (registration: DonorCampRegistration) =>
  registration.source === "self" ? "Self-registered" : registration.source === "invite" ? "Invited" : "Added by organiser"

const CampInvites = () => {
  const dispatch = useAppDispatch()
  const { registrations, upcomingCamps, selectedTab, isLoading, isSubmitting, error, message } = useAppSelector(
    (state) => state.donorCampInvites,
  )

  useEffect(() => {
    void dispatch(getMyCampRegistrationsThunk())
    void dispatch(getUpcomingCampsThunk()) // CHANGED
  }, [dispatch])

  // CHANGED: removed source === "invite" so self sign-ups show too
  const visible = registrations.filter((registration) => getInviteTab(registration) === selectedTab)

  const respond = async (registrationId: string, accept: boolean) => {
    const result = await dispatch(respondToCampInviteThunk({ registrationId, accept }))
    if (respondToCampInviteThunk.rejected.match(result) && result.payload) {
      void dispatch(getMyCampRegistrationsThunk())
    }
  }

  // CHANGED: self register; reload camps if the server refused (e.g. already invited)
  const register = async (bloodCampId: string) => {
    const result = await dispatch(registerForCampThunk(bloodCampId))
    if (registerForCampThunk.rejected.match(result)) {
      void dispatch(getUpcomingCampsThunk())
      void dispatch(getMyCampRegistrationsThunk())
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Camp invites</h1>
        <p className="text-sm text-blood-muted">Invitations from camp organisers and the camps you joined.</p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter camp invites">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selectedTab === tab.value}
            onClick={() => dispatch(setDonorCampInviteTab(tab.value))}
            className={selectedTab === tab.value
              ? "rounded-full bg-blood-primary px-4 py-2 text-sm font-semibold text-white"
              : "rounded-full border border-blood-border bg-white px-4 py-2 text-sm font-semibold text-blood-navy"}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{message}</p>} {/* CHANGED */}
      {isLoading && <p className="text-sm text-blood-muted">Loading camps...</p>}

      {/* CHANGED: Find camps tab */}
      {selectedTab === "find" && (
        <>
          {!isLoading && upcomingCamps.length === 0 && (
            <div className={donorCardClass + " text-center text-sm text-blood-muted"}>No upcoming camps right now.</div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {upcomingCamps.map((camp) => (
              <article key={camp.id} className={donorCardClass + " flex flex-col gap-3"}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-bold text-blood-navy">{camp.title}</h2>
                  {camp.myStatus && (
                    <span className="rounded-full bg-blood-bg-soft px-3 py-1 text-xs font-semibold capitalize text-blood-primary-dark">
                      {camp.myStatus}
                    </span>
                  )}
                </div>
                {camp.organiser && <p className="text-sm text-blood-muted">By {camp.organiser}</p>}
                <p className="flex items-center gap-2 text-sm text-blood-muted">
                  <CalendarDays size={16} /> {formatDonorDate(camp.date)}
                </p>
                <p className="flex items-center gap-2 text-sm text-blood-muted">
                  <Clock size={16} /> {camp.startTime} - {camp.endTime}
                </p>
                <p className="flex items-center gap-2 text-sm text-blood-muted">
                  <MapPin size={16} /> {[camp.venue, camp.city, camp.address].filter(Boolean).join(" · ")}
                </p>

                {camp.myStatus === "" && camp.ineligibleReason && (
                  <p className="text-sm text-red-600">{camp.ineligibleReason}</p>
                )}
                {camp.myStatus === "" && (
                  <button
                    type="button"
                    disabled={isSubmitting || camp.ineligibleReason !== ""}
                    onClick={() => void register(camp.id)}
                    className={donorPrimaryButtonClass + " self-start disabled:opacity-50"}
                  >
                    Register
                  </button>
                )}
                {camp.myStatus === "invited" && (
                  <p className="text-sm text-blood-muted">You are invited. Accept it from the Pending tab.</p>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      {selectedTab !== "find" && !isLoading && visible.length === 0 && (
        <div className={donorCardClass + " text-center text-sm text-blood-muted"}>
          No {tabs.find((tab) => tab.value === selectedTab)?.label.toLowerCase()} camps.
        </div>
      )}

      {selectedTab !== "find" && (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((registration) => {
            const tab = getInviteTab(registration)
            return (
              <article key={registration.id} className={donorCardClass + " flex flex-col gap-3"}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-bold text-blood-navy">{registration.campTitle}</h2>
                  <span className="rounded-full bg-blood-bg-soft px-3 py-1 text-xs font-semibold capitalize text-blood-primary-dark">
                    {tab === "accepted" ? registration.status : tab} {/* CHANGED: show registered/donated/... */}
                  </span>
                </div>
                <p className="text-xs font-semibold text-blood-muted">{sourceLabel(registration)}</p> {/* CHANGED */}
                <p className="flex items-center gap-2 text-sm text-blood-muted">
                  <CalendarDays size={16} /> {formatDonorDate(registration.campDate)}
                </p>
                {(registration.campCity || registration.campVenue || registration.campAddress) && (
                  <p className="flex items-center gap-2 text-sm text-blood-muted">
                    <MapPin size={16} /> {[registration.campVenue, registration.campCity, registration.campAddress].filter(Boolean).join(" · ")}
                  </p>
                )}
                {registration.campCancelled && <p className="text-sm text-red-600">This camp was cancelled.</p>}
                {/* CHANGED: leave before the camp is over */}
                {registration.status === "registered" && registration.campView !== "past" && !registration.campCancelled && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void dispatch(leaveCampThunk(registration.id))}
                    className={donorOutlineButtonClass + " self-start disabled:opacity-50"}
                  >
                    Leave camp
                  </button>
                )}
                {tab === "pending" && (
                  <div className="mt-1 flex gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void respond(registration.id, true)}
                      className={donorPrimaryButtonClass}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void respond(registration.id, false)}
                      className={donorOutlineButtonClass}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default CampInvites
