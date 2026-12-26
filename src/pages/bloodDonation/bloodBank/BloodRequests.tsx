import { useEffect, useState } from "react" // CHANGED: + useEffect (load camp handovers count)
import { useOutletContext, useSearchParams } from "react-router-dom" // CHANGED: + useSearchParams

import { requestFilters } from "../../../constants/blood/bloodBankConstants/bloodBankRequest.constants"
// CHANGED: getHospitalName import removed (hospitalName comes from the API)
import { buildInventoryRows } from "../../../services/helper/blood/bloodBankHelper/bloodBankInventory.helper"
import {
  countBloodBankRequests,
  filterBloodBankRequests,
  unitsLabel,
} from "../../../services/helper/blood/bloodBankHelper/bloodBankRequest.helper"
import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import type { BloodBankRequest, BloodBankRequestFilter } from "../../../types/type/blood/bloodBankType/BloodBankRequest.type"
import BloodBankFilterTabs from "../../../components/bloodDonation/bloodBank/BloodBankFilterTabs"
import BloodBankEmptyState from "../../../components/bloodDonation/bloodBank/BloodBankEmptyState"

import RejectRequestModal from "../../../components/bloodDonation/bloodBank/RejectRequestModal"
import BloodRequestsTable from "../../../components/bloodDonation/bloodBank/BloodRequestsTable"
import BloodBankPatientRequests from "../../../components/bloodDonation/bloodBank/BloodBankPatientRequests" // CHANGED
import type { BloodBankRequestSource } from "../../../types/type/blood/bloodBankType/BloodBankRequest.type" // CHANGED
import BloodBankCampHandovers from "../../../components/bloodDonation/bloodBank/BloodBankCampHandovers" // CHANGED: camp handovers
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { getBloodBankHandoversThunk } from "../../../store/slice/bloodBankHandover.slice" // CHANGED
import { getBloodBankRequestsThunk } from "../../../store/slice/bloodRequest.slice" // CHANGED
import { getBloodBankPatientRequestsThunk } from "../../../store/slice/bloodBankPatientRequest.slice" // CHANGED

const BloodRequests = () => {
  const { stock, requests, patientRequests, lowStockLimit, onAcceptRequest, onRejectRequest, onCancelRequest, onDeliverRequest } =
    useOutletContext<BloodBankOutletContext>() // CHANGED: + patientRequests (for the count)

  // CHANGED: hospitals / patients switch kept in the URL (?from=patients)
  const [searchParams, setSearchParams] = useSearchParams()
  // CHANGED: + ?from=camps (camp handovers)
  const fromParam = searchParams.get("from")
  const source: BloodBankRequestSource = fromParam === "patients" || fromParam === "camps" ? fromParam : "hospitals"

  // CHANGED: camp handovers are loaded here so the tab count is right before the tab is opened
  const dispatch = useAppDispatch()
  const { handovers } = useAppSelector((state) => state.bloodBankHandover)
  useEffect(() => {
    dispatch(getBloodBankHandoversThunk())
    dispatch(getBloodBankRequestsThunk()) // CHANGED: fresh list each time the page opens
    dispatch(getBloodBankPatientRequestsThunk()) // CHANGED
  }, [dispatch])

  const sourceTabs = [
    { value: "hospitals" as BloodBankRequestSource, label: "From hospitals", count: requests.length },
    { value: "patients" as BloodBankRequestSource, label: "From patients", count: patientRequests.length },
    { value: "camps" as BloodBankRequestSource, label: "From camps", count: handovers.length }, // CHANGED
  ]
  const changeSource = (value: BloodBankRequestSource) => setSearchParams(value === "hospitals" ? {} : { from: value }) // CHANGED

  const [filter, setFilter] = useState<BloodBankRequestFilter>("all") // CHANGED: open on the All tab
  const [rejecting, setRejecting] = useState<BloodBankRequest | null>(null)
  const [message, setMessage] = useState("")

  const rows = buildInventoryRows(stock, requests, patientRequests, lowStockLimit) // CHANGED: + patientRequests
  const shownRequests = filterBloodBankRequests(requests, filter)
  const tabs = requestFilters.map((option) => ({ ...option, count: countBloodBankRequests(requests, option.value) }))

  // CHANGED: wait for the API; message only when saved (errors are toasted in the layout)
  const accept = async (request: BloodBankRequest) => {
    const ok = await onAcceptRequest(request.id)
    if (ok) setMessage(`Accepted. ${unitsLabel(request.units)} of ${request.group} reserved for ${request.hospitalName}.`)
  }

  const deliver = async (request: BloodBankRequest) => {
    const ok = await onDeliverRequest(request.id)
    if (ok) setMessage(`Marked as delivered. ${unitsLabel(request.units)} of ${request.group} removed from the inventory.`)
  }

  const confirmReject = async (reason: string) => {
    if (!rejecting) return
    const isAccepted = rejecting.status === "accepted" // CHANGED: accepted -> cancel, new -> reject
    const ok = isAccepted ? await onCancelRequest(rejecting.id, reason) : await onRejectRequest(rejecting.id, reason) // CHANGED
    if (!ok) return
    setMessage(
      isAccepted
        ? "Cancelled. Units are available again. The hospital can see your reason." // CHANGED
        : "Request rejected. The hospital can see your reason.",
    )
    setRejecting(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Blood requests</h1>
        {/* CHANGED: text covers both hospitals and patients */}
        <p className="text-sm text-blood-muted">
          Requests sent by hospitals and patients. Accepting reserves the units until you mark them delivered.
        </p>
      </div>

      {/* CHANGED: hospitals / patients switch */}
      <BloodBankFilterTabs options={sourceTabs} value={source} onChange={changeSource} />

      {/* CHANGED: patient requests */}
      {source === "patients" && <BloodBankPatientRequests />}

      {/* CHANGED: camp collections handed over to this bank */}
      {source === "camps" && <BloodBankCampHandovers />}

      {/* hospital requests (same as before) */}
      {source === "hospitals" && (
        <>
          {message && (
            <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
              {message}
            </p>
          )}

          <BloodBankFilterTabs options={tabs} value={filter} onChange={setFilter} />

          {shownRequests.length === 0 ? (
            <BloodBankEmptyState title="No requests here" message="Try another tab." />
          ) : (
            <BloodRequestsTable requests={shownRequests} rows={rows} onAccept={accept} onReject={setRejecting} onDeliver={deliver} />
          )}

          {rejecting && <RejectRequestModal request={rejecting} onConfirm={confirmReject} onClose={() => setRejecting(null)} />}
        </>
      )}
    </div>
  )
}

export default BloodRequests