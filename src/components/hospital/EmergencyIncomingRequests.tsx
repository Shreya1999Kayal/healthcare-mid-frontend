import { useEffect } from "react"
import EmergencyRequestCard from "./EmergencyRequestCard"
import EmergencyAcceptDialog from "./EmergencyAcceptDialog"
import { hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { HOSPITAL_REQUEST_POLL_MS } from "../../constants/hospitalConstants/hospitalEmergencyRequest.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getHospitalEmergencyRequestsThunk } from "../../store/slice/hospitalEmergencyRequest.slice"

// CHANGED: new file - patient requests on the hospital Emergency page (reloads every 15s)
const EmergencyIncomingRequests = () => {
  const dispatch = useAppDispatch()
  const { requests, isLoading, error } = useAppSelector((state) => state.hospitalEmergencyRequest)

  useEffect(() => {
    dispatch(getHospitalEmergencyRequestsThunk())
    const timer = setInterval(() => dispatch(getHospitalEmergencyRequestsThunk()), HOSPITAL_REQUEST_POLL_MS)
    return () => clearInterval(timer) // page closed -> stop
  }, [dispatch])

  const pendingCount = requests.filter((item) => item.status === "pending").length

  return (
    <section className={`${hospitalCardClass} flex flex-col gap-4`}>
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-bold text-hospital-navy">Incoming patient requests</h2>
        {pendingCount > 0 && <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{pendingCount} new</span>}
      </div>

      {isLoading && <p className="text-sm text-hospital-muted">Loading requests...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!isLoading && !error && requests.length === 0 && <p className="text-sm text-hospital-muted">No open requests from patients.</p>}

      {requests.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {requests.map((request) => (
            <EmergencyRequestCard key={request.id} request={request} />
          ))}
        </div>
      )}

      <EmergencyAcceptDialog />
    </section>
  )
}

export default EmergencyIncomingRequests
