import { useEffect, useState } from "react" // CHANGED: useEffect to load from the API
import { Ambulance, CircleCheck, Navigation, Plus, Search, Wrench } from "lucide-react"
import { toast } from "sonner" // CHANGED: show API errors
import AmbulanceCard from "../../components/hospital/AmbulanceCard"
import AmbulanceForm from "../../components/hospital/AmbulanceForm"
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { ambulanceFilters } from "../../constants/hospitalConstants/hospitalAmbulance.constants" // CHANGED: mock list removed
import { filterAmbulances } from "../../services/helper/hospitalHelper/hospitalAmbulance.helper" // CHANGED: fromAmbulanceForm removed
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  changeAmbulanceStatusThunk,
  completeAmbulanceTripThunk,
  deleteAmbulanceThunk,
  dispatchAmbulanceThunk,
  getAmbulancesThunk,
  saveAmbulanceThunk,
} from "../../store/slice/hospital.slice" // CHANGED
import type {
  AmbulanceFilter,
  AmbulanceFormValues,
  AmbulanceTripValues,
  AmbulanceVehicle,
} from "../../types/type/hospitalType/HospitalAmbulance.type" // CHANGED: AmbulanceTrip -> AmbulanceTripValues
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const Ambulances = () => {
  const dispatch = useAppDispatch() // CHANGED
  const { ambulances, isLoading } = useAppSelector((state) => state.hospital) // CHANGED: real ambulances from the API

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AmbulanceVehicle | undefined>()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<AmbulanceFilter>("all")
  const [message, setMessage] = useState("")

  // CHANGED: load when the page opens (new hospital gets an empty list)
  useEffect(() => {
    dispatch(getAmbulancesThunk())
  }, [dispatch])

  const shownAmbulances = filterAmbulances(ambulances, search, filter)
  const countByStatus = (status: AmbulanceVehicle["status"]) => ambulances.filter((item) => item.status === status).length

  const openAdd = () => {
    setEditing(undefined)
    setFormOpen(true)
    setMessage("")
  }

  const openEdit = (ambulance: AmbulanceVehicle) => {
    setEditing(ambulance)
    setFormOpen(true)
    setMessage("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(undefined)
  }

  // CHANGED: saves on the backend (add or edit)
  const saveAmbulance = async (values: AmbulanceFormValues) => {
    const response = await dispatch(saveAmbulanceThunk({ id: editing?.id, values }))

    if (saveAmbulanceThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      closeForm()
    } else {
      toast.error(response.payload?.message ?? "Could not save the ambulance.")
    }
  }

  // CHANGED: deletes on the backend
  const deleteAmbulance = async (ambulance: AmbulanceVehicle) => {
    if (!(await confirmAction(`Delete ambulance ${ambulance.vehicleNo}?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteAmbulanceThunk(ambulance.id))

    if (deleteAmbulanceThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the ambulance.")
    }
  }

  // CHANGED: available -> on-duty on the backend
  const dispatchAmbulance = async (ambulanceId: string, trip: AmbulanceTripValues) => {
    const response = await dispatch(dispatchAmbulanceThunk({ id: ambulanceId, trip }))

    if (dispatchAmbulanceThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not send the ambulance.")
    }
  }

  // CHANGED: on-duty -> available on the backend
  const completeTrip = async (ambulanceId: string) => {
    const response = await dispatch(completeAmbulanceTripThunk(ambulanceId))

    if (completeAmbulanceTripThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not complete the trip.")
    }
  }

  // CHANGED: available <-> maintenance on the backend
  const toggleMaintenance = async (ambulanceId: string) => {
    const current = ambulances.find((item) => item.id === ambulanceId)
    if (!current) return

    const status = current.status === "maintenance" ? "available" : "maintenance"
    const response = await dispatch(changeAmbulanceStatusThunk({ id: ambulanceId, status }))

    if (changeAmbulanceStatusThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the status.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Ambulances</h1>
          <p className="text-sm text-hospital-muted">Vehicles, drivers and live status.</p>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white hover:bg-hospital-primary-dark"
          >
            <Plus size={16} /> Add ambulance
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HospitalSummaryCard label="Total ambulances" value={ambulances.length} hint="In the fleet" icon={Ambulance} />
        <HospitalSummaryCard label="Available" value={countByStatus("available")} hint="Ready to go" icon={CircleCheck} />
        <HospitalSummaryCard label="On duty" value={countByStatus("on-duty")} hint="On a trip now" icon={Navigation} />
        <HospitalSummaryCard label="Maintenance" value={countByStatus("maintenance")} hint="Not in service" icon={Wrench} />
      </div>

      {formOpen && (
        <AmbulanceForm key={editing?.id ?? "new"} ambulance={editing} ambulances={ambulances} onSave={saveAmbulance} onCancel={closeForm} />
      )}

      <div className={`${hospitalCardClass} flex flex-wrap items-center justify-between gap-3`}>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vehicle number or driver"
            aria-label="Search ambulances"
            className={`${hospitalFieldClass} w-full pl-9`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {ambulanceFilters.map((option) => (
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

      {/* CHANGED: loading -> empty (no ambulances yet) -> no match -> list */}
      {isLoading && ambulances.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading ambulances...</p>
      ) : ambulances.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No ambulances yet. Add your first ambulance.</p>
      ) : shownAmbulances.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No ambulances match your search.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shownAmbulances.map((ambulance) => (
            <AmbulanceCard
              key={ambulance.id}
              ambulance={ambulance}
              onDispatch={dispatchAmbulance}
              onCompleteTrip={completeTrip}
              onToggleMaintenance={toggleMaintenance}
              onEdit={openEdit}
              onDelete={deleteAmbulance}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default Ambulances
