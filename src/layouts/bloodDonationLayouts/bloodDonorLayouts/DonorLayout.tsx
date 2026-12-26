import { useCallback, useEffect } from "react"
import { Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner" // CHANGED
import DonorSidebar from "./DonorSidebar"
import DonorTopbar from "./DonorTopbar"
import DonorNavItem from "../../../components/bloodDonation/bloodDonor/DonorNavItem"
import DonorLockedSection from "../../../components/bloodDonation/bloodDonor/DonorLockedSection"
import { donorCardClass, donorNavLinks } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { DONOR_LOCKED_MESSAGE } from "../../../constants/blood/donorConstants/donorVerification.constants"
import { isDonorSectionLocked } from "../../../services/helper/blood/donorHelper/donorVerification.helper"
import { donorPath, getDonorSection } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { fetchDonorVerification, saveDonorVerification } from "../../../store/slice/donorVerification.slice"
import type { DonorAccount } from "../../../types/type/blood/donorType/DonorVerification.type"
import type { DonorOutletContext } from "../../../types/interface/blood/donorInterface/DonorDashboard.interface"
import { getDonorProfileThunk } from "../../../store/slice/donorProfile.slice"
import { getDonorDonationRecordsThunk } from "../../../store/slice/donorDonationRecord.slice"
import { socket } from "../../../socket"
import { getMyCampRegistrationsThunk, getUpcomingCampsThunk } from "../../../store/slice/donorCampInvite.slice" // CHANGED
import { addLiveNotification, getDonorNotificationsThunk, getDonorUnreadCountThunk } from "../../../store/slice/donorNotification.slice"
import { getDonorPatientRequestsThunk } from "../../../store/slice/donorPatientRequest.slice" // CHANGED
import type { DonorNotification } from "../../../types/type/blood/donorType/DonorNotification.type"

const DonorLayout = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { id = "" } = useParams()
  const user = useAppSelector((state) => state.auth.user)
  const { verification, isSubmitting, error } = useAppSelector((state) => state.donorVerification)
  const { unreadCount } = useAppSelector((state) => state.donorNotifications) // CHANGED
  const verificationStatus = verification?.status // CHANGED
  const { profile } = useAppSelector((state) => state.donorProfile)
  const { records, lastDonationDate } = useAppSelector((state) => state.donorDonationRecords)

  useEffect(() => {
    if (!user?.id) return
    const handleDonorNotification = (notification: DonorNotification) => {
      dispatch(addLiveNotification(notification))
      toast(notification.message) // CHANGED: popup on every page
      // CHANGED: admin approved / rejected -> sections unlock without a refresh
      if (notification.type === "system") void dispatch(fetchDonorVerification())
      // CHANGED: reload the section the notification is about
      if (notification.link === "patient-requests") void dispatch(getDonorPatientRequestsThunk())
      if (notification.link === "records") void dispatch(getDonorDonationRecordsThunk())
      // CHANGED: camp cancelled / changed / new invite -> reload my camps
      if (notification.link === "camp-invites") {
        void dispatch(getMyCampRegistrationsThunk())
        void dispatch(getUpcomingCampsThunk())
      }
    }
    socket.connect()
    socket.on("notification", handleDonorNotification)
    void dispatch(getDonorUnreadCountThunk())
    return () => { socket.off("notification", handleDonorNotification); socket.disconnect() }
  }, [dispatch, user?.id])

  // CHANGED: every 30 seconds while the socket is not connected (Vercel)
  useEffect(() => {
    if (!user?.id) return
    const timer = setInterval(() => {
      if (socket.connected) return
      void dispatch(getDonorNotificationsThunk())
      void dispatch(getDonorUnreadCountThunk())
      // CHANGED: waiting for the admin -> check again (Vercel has no socket)
      if (verificationStatus === "pending") void dispatch(fetchDonorVerification())
    }, 30000)
    return () => clearInterval(timer)
  }, [dispatch, user?.id, verificationStatus]) // CHANGED

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  useEffect(() => {
    if (user?.id) void dispatch(fetchDonorVerification())
  }, [dispatch, user?.id])

  useEffect(() => {
    if (verification?.status !== "approved") return
    void dispatch(getDonorProfileThunk())
    void dispatch(getDonorDonationRecordsThunk())
  }, [dispatch, verification?.status])

  const submitVerification = useCallback(async (formData: FormData, resubmit: boolean) => {
    await dispatch(saveDonorVerification({ formData, resubmit })).unwrap()
    navigate(donorPath("verification", user?.id ?? id))
  }, [dispatch, id, navigate, user?.id])

  if (!user) return <Navigate to="/" replace />
  if (id && id !== user.id) return <Navigate to={donorPath("verification", user.id)} replace />

  // CHANGED: only the first load shows the full page loader
  if (!verification) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blood-bg p-4">
        <div className={`${donorCardClass} w-full max-w-lg text-center`}>
          <p className="font-semibold text-blood-navy">{error ? "Could not load donor verification" : "Loading your donor dashboard…"}</p>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          {error && <button className="mt-4 rounded-md bg-blood-primary px-4 py-2 text-sm font-semibold text-white" onClick={() => void dispatch(fetchDonorVerification())}>Try again</button>}
        </div>
      </div>
    )
  }

  const donor: DonorAccount = {
    id: user.id,
    name: profile?.fullName || verification.details.fullName || user.name,
    city: profile?.city || verification.details.city || "",
    bloodGroup: (profile?.bloodGroup || verification.details.bloodGroup) as DonorAccount["bloodGroup"],
    profilePhoto: profile?.photoUrl,
    verification,
  }
  const status = verification.status
  const outletContext: DonorOutletContext = {
    donor,
    records,
    lastDonationDate,
    onSubmitVerification: submitVerification,
    isSubmitting,
    submitError: error,
  }

  return (
    <div className="flex min-h-screen bg-blood-bg">
      <DonorSidebar donor={donor} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DonorTopbar donor={donor} />
        <nav className="flex gap-2 overflow-x-auto bg-blood-primary p-2 lg:hidden">
          {donorNavLinks.map(({ label, section, icon }) => (
            <DonorNavItem key={section} label={label} icon={icon} to={donorPath(section, donor.id)} locked={isDonorSectionLocked(section, status)} badge={section === "notifications" ? unreadCount : 0} compact />
          ))}
        </nav>
        {error && <p className="mx-4 mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
        <main className="flex-1 p-4 md:p-8">
          {isDonorSectionLocked(getDonorSection(pathname), status) ? (
            <DonorLockedSection donorId={donor.id} status={status} />
          ) : (
            <Outlet key={donor.id} context={outletContext} />
          )}
          {status !== "approved" && getDonorSection(pathname) !== "verification" && (
            <p className="sr-only" role="status">{DONOR_LOCKED_MESSAGE}</p>
          )}
        </main>
      </div>
    </div>
  )
}

export default DonorLayout


