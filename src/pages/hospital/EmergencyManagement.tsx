import { useEffect, useState } from "react" // CHANGED: useEffect added
import { useParams } from "react-router-dom" // CHANGED: hospital id for the details link
import { Ambulance, CircleCheck, Plus, Search, Siren, TriangleAlert } from "lucide-react"
import { toast } from "sonner" // CHANGED: show API errors
import EmergencyCaseCard from "../../components/hospital/EmergencyCaseCard"
import EmergencyCaseForm from "../../components/hospital/EmergencyCaseForm"
import EmergencyErStatus from "../../components/hospital/EmergencyErStatus" // CHANGED
import EmergencyIncomingRequests from "../../components/hospital/EmergencyIncomingRequests" // CHANGED: patient requests
import HospitalSummaryCard from "../../components/hospital/HospitalSummaryCard"
import {
  HOSPITAL_BASE_PATH,
  hospitalCardClass,
  hospitalFieldClass,
} from "../../constants/hospitalConstants/hospitalDashboard.constants"
import { ALL_BRANCHES, emergencyFilters } from "../../constants/hospitalConstants/hospitalEmergency.constants" // CHANGED: mock list removed
import {
  filterEmergencyCases,
  getActiveBranches,
  getFreeWards,
  getOpenDepartments,
  isActiveEmergency,
  isClosedToday,
  sortEmergencyCases,
} from "../../services/helper/hospitalHelper/hospitalEmergency.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { useHospitalEmergency } from "../../hooks/useHospitalEmergency" // CHANGED
import { changeErStatusThunk, setEmergencyBranchFilter } from "../../store/slice/hospital.slice" // CHANGED
import { getHospitalDoctorsThunk } from "../../store/slice/hospitalDoctor.slice" // CHANGED
import type { EmergencyCaseFormValues, EmergencyFilter } from "../../types/type/hospitalType/HospitalEmergency.type"
import type { HospitalBranch } from "../../types/type/hospitalType/HospitalBranch.type"

// CHANGED: same pill style for status pills and branch pills
const pillClass = (selected: boolean) =>
  `rounded-full px-4 py-1.5 text-xs font-semibold ${
    selected ? "bg-hospital-primary text-white" : "border border-hospital-border bg-white text-hospital-navy hover:bg-hospital-bg"
  }`

const EmergencyManagement = () => {
  const { id } = useParams() // CHANGED
  const dispatch = useAppDispatch() // CHANGED
  const { emergencyCases, emergencyBranchFilter, branches, departments, wards, ambulances, isLoading } = useAppSelector(
    (state) => state.hospital,
  ) // CHANGED: real data from the API

  // CHANGED: doctors for the "Assigned doctor" dropdown
  useEffect(() => {
    dispatch(getHospitalDoctorsThunk())
  }, [dispatch])

  // CHANGED: cases and accepting useState removed (they come from Redux now)
  const [formOpen, setFormOpen] = useState(false)
  const [filter, setFilter] = useState<EmergencyFilter>("active")
  const [search, setSearch] = useState("")
  const [message, setMessage] = useState("")

  // CHANGED: loads cases, branches, departments, wards, ambulances + shared actions
  const { saveCase, assignCase, changeStatus } = useHospitalEmergency(setMessage)

  const activeBranches = getActiveBranches(branches)
  const openDepartments = getOpenDepartments(departments)
  const freeWards = getFreeWards(wards)
  const availableAmbulances = ambulances.filter((item) => item.status === "available")

  const shownCases = sortEmergencyCases(filterEmergencyCases(emergencyCases, filter, search, emergencyBranchFilter))

  const activeCases = emergencyCases.filter((item) => isActiveEmergency(item.status))
  const criticalCases = activeCases.filter((item) => item.priority === "critical")
  const incomingCount = activeCases.filter((item) => item.status === "incoming").length
  const closedCount = emergencyCases.filter(isClosedToday).length // CHANGED: only today

  const branchPills = [
    { id: ALL_BRANCHES, name: "All branches" },
    ...activeBranches.map((branch) => ({ id: branch.id, name: branch.name })),
  ]

  // CHANGED: saves on the backend
  const saveNewCase = async (values: EmergencyCaseFormValues) => {
    const saved = await saveCase({ values })
    if (saved) {
      setFormOpen(false)
      setFilter("active")
    }
  }

  // CHANGED: accepting <-> diverting for one branch
  const toggleEr = async (branch: HospitalBranch) => {
    const response = await dispatch(changeErStatusThunk({ branchId: branch.id, accepting: branch.erAccepting === false }))

    if (changeErStatusThunk.fulfilled.match(response)) {
      setMessage(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not change the ER status.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Emergency</h1>
          <p className="text-sm text-hospital-muted">Incoming emergency cases and ambulance arrivals.</p>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={() => {
              setFormOpen(true)
              setMessage("")
            }}
            className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={16} /> Register case
          </button>
        )}
      </div>

      {/* CHANGED: ER status per branch */}
      <EmergencyErStatus branches={activeBranches} onToggle={toggleEr} />

      {/* CHANGED: Request ambulance / I'm coming / Book bed from patients */}
      <EmergencyIncomingRequests />

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HospitalSummaryCard label="Active cases" value={activeCases.length} hint="In the ER now" icon={Siren} />
        <HospitalSummaryCard label="Critical" value={criticalCases.length} hint="Need care first" icon={TriangleAlert} />
        <HospitalSummaryCard label="Incoming" value={incomingCount} hint="Ambulances on the way" icon={Ambulance} />
        <HospitalSummaryCard label="Closed today" value={closedCount} hint="Admitted, discharged or moved" icon={CircleCheck} />
      </div>

      {criticalCases.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-600" />
          <p className="text-sm text-red-700">
            <span className="font-bold">Critical: </span>
            {criticalCases.map((item) => item.patient).join(", ")}
          </p>
        </div>
      )}

      {/* CHANGED: form gets real branches, departments and free ambulances */}
      {formOpen && (
        <EmergencyCaseForm
          branches={activeBranches}
          departments={openDepartments}
          ambulances={availableAmbulances}
          onSave={saveNewCase}
          onCancel={() => setFormOpen(false)}
        />
      )}

      <div className={`${hospitalCardClass} flex flex-col gap-3`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-hospital-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient or what happened"
              aria-label="Search emergency cases"
              className={`${hospitalFieldClass} w-full pl-9`}
            />
          </div>
          <div className="flex gap-2">
            {emergencyFilters.map((option) => (
              <button key={option.value} type="button" onClick={() => setFilter(option.value)} className={pillClass(filter === option.value)}>
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* CHANGED: branch pills (only when there is more than one branch) */}
        {activeBranches.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {branchPills.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => dispatch(setEmergencyBranchFilter(branch.id))}
                className={pillClass(emergencyBranchFilter === branch.id)}
              >
                {branch.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* CHANGED: loading -> empty (no cases yet) -> no match -> list */}
      {isLoading && emergencyCases.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>Loading emergency cases...</p>
      ) : emergencyCases.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No emergency cases yet.</p>
      ) : shownCases.length === 0 ? (
        <p className={`${hospitalCardClass} text-center text-sm text-hospital-muted`}>No emergency cases here.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shownCases.map((item) => (
            <EmergencyCaseCard
              key={item.id}
              emergencyCase={item}
              departments={openDepartments}
              wards={freeWards}
              detailsPath={`${HOSPITAL_BASE_PATH}/emergency/${id}/case/${item.id}`}
              onAssign={assignCase}
              onStatusChange={changeStatus}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default EmergencyManagement
