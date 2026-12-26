import { useEffect, useState } from "react" // CHANGED: useEffect to load blood stock from the API
import { CircleAlert, Droplet, RefreshCw, Search, Send, Siren, TriangleAlert } from "lucide-react" // CHANGED: RefreshCw
import { toast } from "sonner" // CHANGED: show API errors
import BloodRequestForm from "../../components/hospital/BloodRequestForm"
import BloodRequestsTable from "../../components/hospital/BloodRequestsTable"
import BloodStockGrid from "../../components/hospital/BloodStockGrid"
import PatientBloodRequestsTable from "../../components/hospital/PatientBloodRequestsTable" // CHANGED
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import {
  bloodGroups,
  bloodRequestFilters, // CHANGED: hospitalBloodRequests mock removed
} from "../../constants/hospitalConstants/hospitalBlood.constants"
import {
  filterBloodRequests,
  getStockLevel,
  isActiveRequest,
  toBloodRequestBody, // CHANGED: replaces fromBloodRequestForm
} from "../../services/helper/hospitalHelper/hospitalBlood.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { changeBloodStockThunk, getBloodStockThunk } from "../../store/slice/hospital.slice" // CHANGED
import {
  cancelHospitalBloodRequestThunk,
  createHospitalBloodRequestThunk,
  getBloodBanksForHospitalThunk,
  getHospitalBloodRequestsThunk,
} from "../../store/slice/hospitalBloodRequest.slice" // CHANGED: real blood requests
import {
  acceptPatientBloodRequestThunk,
  deliverPatientBloodRequestThunk,
  dispatchPatientBloodRequestThunk,
  getHospitalPatientBloodRequestsThunk,
  rejectPatientBloodRequestThunk,
} from "../../store/slice/hospitalPatientBloodRequest.slice" // CHANGED: requests from patients
import type {
  BloodGroup,
  BloodRequestFilter,
  BloodRequestFormValues,
  HospitalBloodRequest, // CHANGED: BloodStockItem not needed here any more
} from "../../types/type/hospitalType/HospitalBlood.type"
import type { HospitalPatientBloodRequest } from "../../types/type/hospitalType/HospitalBlood.type" // CHANGED
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const BloodManagement = () => {
  const dispatch = useAppDispatch() // CHANGED
  const { bloodStock: stock } = useAppSelector((state) => state.hospital) // CHANGED: real blood stock from the API

  // CHANGED: real requests + blood banks from the API (useState removed)
  const { requests, bloodBanks } = useAppSelector((state) => state.hospitalBloodRequest)

  // CHANGED: requests that patients sent to this hospital
  const { requests: patientRequests, isLoading: patientLoading } = useAppSelector(
    (state) => state.hospitalPatientBloodRequest,
  )
  const [formOpen, setFormOpen] = useState(false)
  const [filter, setFilter] = useState<BloodRequestFilter>("active")
  const [search, setSearch] = useState("")
  const [group, setGroup] = useState("all")
  const [message, setMessage] = useState("")

  // CHANGED: stock + requests + banks. Delivered requests have already added units to the stock on the backend
  useEffect(() => {
    dispatch(getBloodStockThunk())
    dispatch(getHospitalBloodRequestsThunk())
    dispatch(getBloodBanksForHospitalThunk())
    dispatch(getHospitalPatientBloodRequestsThunk()) // CHANGED: patient requests
  }, [dispatch])

  const shownRequests = filterBloodRequests(requests, filter, search, group)

  const totalUnits = stock.reduce((sum, item) => sum + item.units, 0)
  const lowGroups = stock.filter((item) => getStockLevel(item.units) === "low").map((item) => item.group)
  const outGroups = stock.filter((item) => getStockLevel(item.units) === "out").map((item) => item.group)
  const activeRequests = requests.filter((request) => isActiveRequest(request.status))
  const emergencyCount = activeRequests.filter((request) => request.urgency === "emergency").length

  // CHANGED: +1 add, -1 use, saved on the backend (backend stops it going below 0)
  const changeUnits = async (bloodGroup: BloodGroup, change: number) => {
    const action = change > 0 ? "increase" : "decrease"
    const response = await dispatch(changeBloodStockThunk({ bloodGroup, action }))

    if (changeBloodStockThunk.rejected.match(response)) {
      toast.error(response.payload?.message ?? "Could not update the blood stock.")
    }
  }

  // CHANGED: sends the request to the API
  const saveRequest = async (values: BloodRequestFormValues) => {
    const response = await dispatch(createHospitalBloodRequestThunk(toBloodRequestBody(values)))
    if (createHospitalBloodRequestThunk.fulfilled.match(response)) {
      setFormOpen(false)
      setFilter("active")
      setMessage(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not send the request.")
  }

  // CHANGED: cancel on the API (frees reserved units at the bank)
  const cancelRequest = async (request: HospitalBloodRequest) => {
    if (!(await confirmAction(`Cancel the ${request.group} request for ${request.patient}?`))) return // CHANGED: themed dialog
    const response = await dispatch(cancelHospitalBloodRequestThunk(request.id))
    if (cancelHospitalBloodRequestThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not cancel the request.")
  }

  // CHANGED: accept -> backend takes units out of your stock, so reload the stock
  const acceptPatientRequest = async (request: HospitalPatientBloodRequest) => {
    if (!(await confirmAction(`Accept ${request.units} unit(s) of ${request.group} for ${request.patient}?`, "Yes, accept", false))) return // CHANGED: themed dialog
    const response = await dispatch(acceptPatientBloodRequestThunk(request.id))
    if (acceptPatientBloodRequestThunk.fulfilled.match(response)) {
      dispatch(getBloodStockThunk())
      setMessage(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not accept the request.")
  }

  // CHANGED: reject needs a reason (backend refunds ₹20 to the patient)
  const rejectPatientRequest = async (request: HospitalPatientBloodRequest) => {
    const reason = window.prompt(`Why are you rejecting the ${request.group} request for ${request.patient}?`)
    if (!reason || reason.trim().length < 3) {
      if (reason !== null) toast.error("Reason must be at least 3 characters.")
      return
    }
    const response = await dispatch(rejectPatientBloodRequestThunk({ id: request.id, reason: reason.trim() }))
    if (rejectPatientBloodRequestThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not reject the request.")
  }

  // CHANGED: accepted -> on the way
  const dispatchPatientRequest = async (request: HospitalPatientBloodRequest) => {
    const response = await dispatch(dispatchPatientBloodRequestThunk(request.id))
    if (dispatchPatientBloodRequestThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not mark as dispatched.")
  }

  // CHANGED: on the way -> delivered
  const deliverPatientRequest = async (request: HospitalPatientBloodRequest) => {
    const response = await dispatch(deliverPatientBloodRequestThunk(request.id))
    if (deliverPatientBloodRequestThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      return
    }
    toast.error(response.payload?.message ?? "Could not mark as delivered.")
  }

  // CHANGED: markReceived deleted - the bank's "Mark delivered" closes it and adds units to your stock

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Blood management</h1>
          <p className="text-sm text-hospital-muted">Blood stock and requests to blood banks.</p>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={() => {
              setFormOpen(true)
              setMessage("")
            }}
            className="flex items-center gap-2 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white hover:bg-hospital-primary-dark"
          >
            <Send size={16} /> Request blood
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HospitalSummaryCard label="Units in stock" value={totalUnits} hint="All blood groups" icon={Droplet} />
        <HospitalSummaryCard
          label="Low or out"
          value={lowGroups.length + outGroups.length}
          hint="Blood groups to refill"
          icon={TriangleAlert}
        />
        <HospitalSummaryCard label="Active requests" value={activeRequests.length} hint="Waiting for blood" icon={Send} />
        <HospitalSummaryCard label="Emergency requests" value={emergencyCount} hint="Still active" icon={Siren} />
      </div>

      {(outGroups.length > 0 || lowGroups.length > 0) && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <CircleAlert size={18} className="mt-0.5 shrink-0 text-amber-700" />
          <div className="text-sm text-amber-800">
            {outGroups.length > 0 && (
              <p>
                <span className="font-bold">Out of stock:</span> {outGroups.join(", ")}
              </p>
            )}
            {lowGroups.length > 0 && (
              <p>
                <span className="font-bold">Low stock:</span> {lowGroups.join(", ")}
              </p>
            )}
          </div>
        </div>
      )}

      <BloodStockGrid stock={stock} onChangeUnits={changeUnits} />

      {/* CHANGED: requests coming from patients */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-hospital-navy">Requests from patients</h2>
          <button
            type="button"
            onClick={() => dispatch(getHospitalPatientBloodRequestsThunk())}
            className="flex items-center gap-1.5 rounded-md border border-hospital-border bg-white px-3 py-1.5 text-xs font-semibold text-hospital-navy hover:bg-hospital-bg"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {patientLoading ? (
          <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading...</p>
        ) : patientRequests.length === 0 ? (
          <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No requests from patients yet.</p>
        ) : (
          <PatientBloodRequestsTable
            requests={patientRequests}
            onAccept={acceptPatientRequest}
            onReject={rejectPatientRequest}
            onDispatch={dispatchPatientRequest}
            onDeliver={deliverPatientRequest}
          />
        )}
      </div>

      {formOpen && <BloodRequestForm bloodBanks={bloodBanks} onSave={saveRequest} onCancel={() => setFormOpen(false)} />} {/* CHANGED */}

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-bold text-hospital-navy">Requests to blood banks</h2>

        <div className={`${hospitalCardClass} flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient or blood bank"
                aria-label="Search blood requests"
                className={`${hospitalFieldClass} w-full pl-9`}
              />
            </div>
            <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Filter by blood group" className={hospitalFieldClass}>
              <option value="all">All groups</option>
              {bloodGroups.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            {bloodRequestFilters.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  filter === option.value
                    ? "bg-hospital-primary text-white"
                    : "border border-hospital-border bg-white text-hospital-navy hover:bg-hospital-bg"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {shownRequests.length === 0 ? (
          <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No requests here.</p>
        ) : (
          <BloodRequestsTable requests={shownRequests} onCancelRequest={cancelRequest} /* CHANGED: onMarkReceived removed */ />
        )}
      </div>
    </div>
  )
}

export default BloodManagement