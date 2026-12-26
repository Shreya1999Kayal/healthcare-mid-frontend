import { useReducer } from "react"
import { useOutletContext } from "react-router-dom"

import BloodBankFilterTabs from "./BloodBankFilterTabs"
import BloodBankEmptyState from "./BloodBankEmptyState"
import BloodBankPatientRequestsTable from "./BloodBankPatientRequestsTable"
import BloodBankPatientRejectModal from "./BloodBankPatientRejectModal"
import { patientRequestFilters } from "../../../constants/blood/bloodBankConstants/bloodBankRequest.constants"
import {
  countPatientRequests,
  filterPatientRequests,
  unitsLabel,
} from "../../../services/helper/blood/bloodBankHelper/bloodBankRequest.helper"
import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import type {
  BloodBankPatientRequest,
  BloodBankPatientRequestFilter,
} from "../../../types/type/blood/bloodBankType/BloodBankRequest.type"

// CHANGED: new file, patient requests section for the Blood requests page
type State = {
  filter: BloodBankPatientRequestFilter
  rejecting: BloodBankPatientRequest | null
  message: string
}

type Action =
  | { type: "SET_FILTER"; filter: BloodBankPatientRequestFilter }
  | { type: "OPEN_REJECT"; request: BloodBankPatientRequest }
  | { type: "CLOSE_REJECT" }
  | { type: "SET_MESSAGE"; message: string }

const initialState: State = { filter: "all", rejecting: null, message: "" }

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "SET_FILTER":
      return { ...state, filter: action.filter }
    case "OPEN_REJECT":
      return { ...state, rejecting: action.request }
    case "CLOSE_REJECT":
      return { ...state, rejecting: null }
    case "SET_MESSAGE":
      return { ...state, message: action.message }
    default:
      return state
  }
}

const BloodBankPatientRequests = () => {
  const { patientRequests, onAcceptPatientRequest, onRejectPatientRequest, onCancelPatientRequest, onDispatchPatientRequest, onDeliverPatientRequest } =
    useOutletContext<BloodBankOutletContext>()

  const [state, dispatch] = useReducer(reducer, initialState)

  const shownRequests = filterPatientRequests(patientRequests, state.filter)
  const tabs = patientRequestFilters.map((option) => ({ ...option, count: countPatientRequests(patientRequests, option.value) }))

  const accept = async (request: BloodBankPatientRequest) => {
    const ok = await onAcceptPatientRequest(request.id)
    if (ok) dispatch({ type: "SET_MESSAGE", message: `Accepted. ${unitsLabel(request.units)} of ${request.group} reserved for ${request.patient}.` })
  }

  const sendOut = async (request: BloodBankPatientRequest) => {
    const ok = await onDispatchPatientRequest(request.id)
    if (ok) dispatch({ type: "SET_MESSAGE", message: `Dispatched to ${request.patient}.` })
  }

  const deliver = async (request: BloodBankPatientRequest) => {
    const ok = await onDeliverPatientRequest(request.id)
    if (ok) dispatch({ type: "SET_MESSAGE", message: `Delivered. ${unitsLabel(request.units)} of ${request.group} removed from the inventory.` })
  }

  const confirmReject = async (reason: string) => {
    if (!state.rejecting) return
    const { id, status } = state.rejecting
    const isAccepted = status === "accepted" // CHANGED: accepted -> cancel, new -> reject
    const ok = isAccepted ? await onCancelPatientRequest(id, reason) : await onRejectPatientRequest(id, reason) // CHANGED
    if (!ok) return
    dispatch({
      type: "SET_MESSAGE",
      message: isAccepted
        ? "Cancelled. Units are available again and the patient will be refunded." // CHANGED
        : "Request rejected. The patient gets ₹20 back and can see your reason.", // CHANGED: was ₹25, backend refunds ₹20
    })
    dispatch({ type: "CLOSE_REJECT" })
  }

  return (
    <div className="flex flex-col gap-6">
      {state.message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {state.message}
        </p>
      )}

      <BloodBankFilterTabs options={tabs} value={state.filter} onChange={(filter) => dispatch({ type: "SET_FILTER", filter })} />

      {shownRequests.length === 0 ? (
        <BloodBankEmptyState title="No patient requests here" message="Try another tab." />
      ) : (
        <BloodBankPatientRequestsTable
          requests={shownRequests}
          onAccept={accept}
          onReject={(request) => dispatch({ type: "OPEN_REJECT", request })}
          onDispatch={sendOut}
          onDeliver={deliver}
        />
      )}

      {state.rejecting && (
        <BloodBankPatientRejectModal
          request={state.rejecting}
          onConfirm={confirmReject}
          onClose={() => dispatch({ type: "CLOSE_REJECT" })}
        />
      )}
    </div>
  )
}

export default BloodBankPatientRequests
