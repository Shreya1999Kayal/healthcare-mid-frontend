import { useEffect, useState } from "react" // CHANGED: useEffect to load from the API
import { Activity, BedDouble, CircleAlert, Gauge, Plus } from "lucide-react"
import { toast } from "sonner" // CHANGED: show API errors
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import WardCard from "../../components/hospital/WardCard"
import WardForm from "../../components/hospital/WardForm"
import { hospitalCardClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { wardFilters } from "../../constants/hospitalConstants/hospitalBed.constants" // CHANGED: mock hospitalWards removed
import {
  filterWards,
  getFreeBeds,
  getOccupancy,
  getWardAvailability,
  isCriticalCare,
} from "../../services/helper/hospitalHelper/hospitalBed.helper" // CHANGED: fromWardForm removed
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  changeWardOccupiedThunk,
  deleteWardThunk,
  getWardsThunk,
  saveWardThunk,
} from "../../store/slice/hospital.slice" // CHANGED
import type { HospitalWard, WardFilter, WardFormValues } from "../../types/type/hospitalType/HospitalBed.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const BedsICU = () => {
  const dispatch = useAppDispatch() // CHANGED
  const { wards, approvedBeds, isLoading } = useAppSelector((state) => state.hospital) // CHANGED: approvedBeds

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<HospitalWard | undefined>()
  const [filter, setFilter] = useState<WardFilter>("all")
  const [message, setMessage] = useState("")

  // CHANGED: load when the page opens (new hospital gets an empty list)
  useEffect(() => {
    dispatch(getWardsThunk())
  }, [dispatch])

  const shownWards = filterWards(wards, filter)

  const totalBeds = wards.reduce((sum, ward) => sum + ward.total, 0)
  const bedsLeft = approvedBeds - totalBeds // CHANGED: 350 - 250 = 100
  const formBedsLeft = bedsLeft + (editing ? editing.total : 0) // CHANGED: when editing, give back its own beds
  const occupiedBeds = wards.reduce((sum, ward) => sum + ward.occupied, 0)
  const criticalWards = wards.filter((ward) => isCriticalCare(ward.category))
  const criticalFree = criticalWards.reduce((sum, ward) => sum + getFreeBeds(ward), 0)
  const criticalTotal = criticalWards.reduce((sum, ward) => sum + ward.total, 0)

  // Wards that need attention
  const fullWards = wards.filter((ward) => getWardAvailability(ward) === "full")
  const lowWards = wards.filter((ward) => getWardAvailability(ward) === "low")

  const openAdd = () => {
    setEditing(undefined)
    setFormOpen(true)
    setMessage("")
  }

  const openEdit = (ward: HospitalWard) => {
    setEditing(ward)
    setFormOpen(true)
    setMessage("")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(undefined)
  }

  // CHANGED: saves on the backend (add or edit)
  const saveWard = async (values: WardFormValues) => {
    const response = await dispatch(saveWardThunk({ id: editing?.id, values }))

    if (saveWardThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
      closeForm()
    } else {
      toast.error(response.payload?.message ?? "Could not save the ward.")
    }
  }

  // CHANGED: deletes on the backend
  const deleteWard = async (ward: HospitalWard) => {
    if (!(await confirmAction(`Delete ${ward.name}?`))) return // CHANGED: themed dialog

    const response = await dispatch(deleteWardThunk(ward.id))

    if (deleteWardThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the ward.")
    }
  }

  // CHANGED: +1 admit, -1 discharge on the backend
  const changeOccupied = async (wardId: string, change: number) => {
    const response = await dispatch(changeWardOccupiedThunk({ id: wardId, change }))

    if (changeWardOccupiedThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not update the beds.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Beds and ICU</h1>
          <p className="text-sm text-hospital-muted">Bed types, total count and live availability.</p>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={openAdd}
            disabled={bedsLeft <= 0} // CHANGED: no beds left to add
            className="flex items-center gap-2 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white hover:bg-hospital-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={16} /> Add ward
          </button>
        )}
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* CHANGED: hint shows the limit */}
        <HospitalSummaryCard label="Total beds" value={totalBeds} hint={`${wards.length} wards, ${bedsLeft} of ${approvedBeds} left to add`} icon={BedDouble} />
        <HospitalSummaryCard label="Free beds" value={totalBeds - occupiedBeds} hint="Ready for patients" icon={BedDouble} />
        <HospitalSummaryCard label="Occupancy" value={`${getOccupancy(occupiedBeds, totalBeds)}%`} hint="All wards" icon={Gauge} />
        <HospitalSummaryCard label="ICU / NICU free" value={`${criticalFree}/${criticalTotal}`} hint="Critical care beds" icon={Activity} />
      </div>

      {(fullWards.length > 0 || lowWards.length > 0) && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <CircleAlert size={18} className="mt-0.5 shrink-0 text-amber-700" />
          <div className="text-sm text-amber-800">
            {fullWards.length > 0 && (
              <p>
                <span className="font-bold">Full:</span> {fullWards.map((ward) => ward.name).join(", ")}
              </p>
            )}
            {lowWards.length > 0 && (
              <p>
                <span className="font-bold">Almost full:</span> {lowWards.map((ward) => ward.name).join(", ")}
              </p>
            )}
          </div>
        </div>
      )}

      {/* CHANGED: bedsLeft */}
      {formOpen && <WardForm key={editing?.id ?? "new"} ward={editing} bedsLeft={formBedsLeft} onSave={saveWard} onCancel={closeForm} />}

      <div className={`${hospitalCardClass} flex flex-wrap gap-2`}>
        {wardFilters.map((option) => (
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

      {/* CHANGED: loading -> empty (no wards yet) -> no ward of this type -> list */}
      {isLoading && wards.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading wards...</p>
      ) : wards.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No wards yet. Add your first ward.</p>
      ) : shownWards.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No wards of this type yet.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shownWards.map((ward) => (
            <WardCard key={ward.id} ward={ward} onEdit={openEdit} onDelete={deleteWard} onChangeOccupied={changeOccupied} />
          ))}
        </div>
      )}
    </div>
  )
}

export default BedsICU