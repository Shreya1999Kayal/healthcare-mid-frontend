import { Link } from "react-router-dom" // CHANGED: link to the case page
import { Ambulance, BedDouble, Building2, Clock, Stethoscope, UserRound } from "lucide-react"
import { toast } from "sonner" // CHANGED: small checks before Admit / Transfer
import { useAppSelector } from "../../hooks/useRedux" // CHANGED
import { hospitalCardClass, hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import {
  arrivalModeLabels,
  caseTypeLabels,
  emergencyStatusStyles,
  priorityBorders,
  priorityStyles,
} from "../../constants/hospitalConstants/hospitalEmergency.constants" // CHANGED: emergencyDoctorOptions removed
import {
  formatEmergencyTime,
  getEmergencyActions,
  getEmergencyDoctorOptions,
  isActiveEmergency,
} from "../../services/helper/hospitalHelper/hospitalEmergency.helper"
import type { EmergencyCaseCardProps } from "../../types/interface/hospitalInterface/HospitalEmergency.interface"
import type { EmergencyStatus } from "../../types/type/hospitalType/HospitalEmergency.type"

const inputClass = `${hospitalFieldClass} w-full`

const EmergencyCaseCard = ({ emergencyCase, departments, wards, detailsPath, onAssign, onStatusChange }: EmergencyCaseCardProps) => {
  const priority = priorityStyles[emergencyCase.priority]
  const status = emergencyStatusStyles[emergencyCase.status]
  const actions = getEmergencyActions(emergencyCase.status)
  const isActive = isActiveEmergency(emergencyCase.status)
  const hospitalDoctors = useAppSelector((state) => state.hospitalDoctor.hospitalDoctors) // CHANGED: real doctors
  const doctorOptions = getEmergencyDoctorOptions(hospitalDoctors, emergencyCase.departmentName) // CHANGED

  const patientLine = [emergencyCase.patient, emergencyCase.age !== undefined ? `${emergencyCase.age} yrs` : "", emergencyCase.gender]
    .filter(Boolean)
    .join(" · ")

  // CHANGED: new department clears the doctor (doctor may be from another department)
  const changeDepartment = (departmentId: string) =>
    onAssign({ id: emergencyCase.id, departmentId, assignedDoctor: "" })

  const changeDoctor = (doctor: string) =>
    onAssign({ id: emergencyCase.id, departmentId: emergencyCase.departmentId, assignedDoctor: doctor })

  // CHANGED: Admit / Discharge / Transfer read the small form below (no useState)
  const closeCase = (next: EmergencyStatus, form: HTMLFormElement | null) => {
    if (!form) return

    const data = new FormData(form)
    const wardId = String(data.get("wardId") ?? "")
    const transferTo = String(data.get("transferTo") ?? "").trim()

    if (next === "admitted" && !emergencyCase.departmentId) {
      toast.error("Pick the department first.")
      return
    }
    if (next === "admitted" && !wardId) {
      toast.error("Pick a ward to admit.")
      return
    }
    if (next === "transferred" && !transferTo) {
      toast.error("Write the hospital name to transfer.")
      return
    }

    onStatusChange({
      id: emergencyCase.id,
      body: { status: next, wardId, departmentId: emergencyCase.departmentId, transferTo },
    })
  }

  return (
    <article className={`${hospitalCardClass} flex flex-col gap-4 border-l-4 ${priorityBorders[emergencyCase.priority]}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-hospital-navy">{caseTypeLabels[emergencyCase.caseType]}</h3>
          <p className="text-sm text-hospital-navy">{emergencyCase.complaint}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priority.className}`}>{priority.label}</span>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
        </div>
      </div>

      <ul className="flex flex-col gap-2 text-sm text-hospital-navy">
        <li className="flex items-center gap-2">
          <UserRound size={16} className="shrink-0 text-hospital-primary-dark" /> {patientLine}
        </li>
        <li className="flex items-center gap-2">
          <Ambulance size={16} className="shrink-0 text-hospital-primary-dark" />
          {arrivalModeLabels[emergencyCase.arrivalMode]}
          {emergencyCase.ambulanceNo && ` (${emergencyCase.ambulanceNo})`}
          {/* CHANGED: our own ambulance tag */}
          {emergencyCase.ambulanceId && (
            <span className="rounded-full bg-hospital-bg px-2 py-0.5 text-xs font-semibold text-hospital-primary-dark">Our ambulance</span>
          )}
        </li>
        <li className="flex items-center gap-2">
          {/* CHANGED: time from the backend date */}
          <Clock size={16} className="shrink-0 text-hospital-primary-dark" /> Reported at {formatEmergencyTime(emergencyCase.reportedAt)}
        </li>
        <li className="flex items-center gap-2">
          {/* CHANGED: branch */}
          <Building2 size={16} className="shrink-0 text-hospital-primary-dark" /> {emergencyCase.branchName || "No branch"}
        </li>

        {/* CHANGED: closed case shows where the patient went */}
        {!isActive && (
          <>
            <li className="flex items-center gap-2">
              <Stethoscope size={16} className="shrink-0 text-hospital-primary-dark" />
              {emergencyCase.assignedDoctor || "No doctor assigned"}
              {emergencyCase.departmentName && ` · ${emergencyCase.departmentName}`}
            </li>
            {emergencyCase.wardName && (
              <li className="flex items-center gap-2">
                <BedDouble size={16} className="shrink-0 text-hospital-primary-dark" /> {emergencyCase.wardName}
              </li>
            )}
            {emergencyCase.transferTo && (
              <li className="flex items-center gap-2">
                <Building2 size={16} className="shrink-0 text-hospital-primary-dark" /> Moved to {emergencyCase.transferTo}
              </li>
            )}
          </>
        )}
      </ul>

      {/* CHANGED: department + doctor can be changed only while the case is active */}
      {isActive && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-hospital-navy">Department</span>
            <select value={emergencyCase.departmentId} onChange={(e) => changeDepartment(e.target.value)} className={inputClass}>
              <option value="">Not decided yet</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-hospital-navy">Assigned doctor</span>
            <select value={emergencyCase.assignedDoctor} onChange={(e) => changeDoctor(e.target.value)} className={inputClass}>
              <option value="">{doctorOptions.length === 0 ? "No doctor" : "Not assigned"}</option> {/* CHANGED */}
              {doctorOptions.map((doctor) => (
                <option key={doctor} value={doctor}>
                  {doctor}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* Incoming -> Mark arrived, Arrived -> Start treatment */}
      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-hospital-border pt-4">
          {actions.map((action) => {
            // Treatment starts only after a doctor is assigned
            const needsDoctor = action.next === "in-treatment" && !emergencyCase.assignedDoctor

            return (
              <button
                key={action.label}
                type="button"
                onClick={() => onStatusChange({ id: emergencyCase.id, body: { status: action.next } })} // CHANGED
                disabled={needsDoctor}
                title={needsDoctor ? "Assign a doctor first" : undefined}
                className="rounded-md bg-hospital-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-hospital-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                {action.label}
              </button>
            )
          })}
        </div>
      )}

      {/* CHANGED: close box for In treatment (Admit needs a ward, Transfer needs a hospital name) */}
      {emergencyCase.status === "in-treatment" && (
        <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3 border-t border-hospital-border pt-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-hospital-navy">Ward (for Admit)</span>
            <select name="wardId" defaultValue="" className={inputClass}>
              <option value="">{wards.length > 0 ? "Select" : "No free bed"}</option>
              {wards.map((ward) => (
                <option key={ward.id} value={ward.id}>
                  {ward.name} · {ward.total - ward.occupied} free
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-hospital-navy">Hospital (for Transfer)</span>
            <input name="transferTo" placeholder="e.g. SSKM Hospital, Kolkata" className={inputClass} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={(e) => closeCase("admitted", e.currentTarget.form)}
              className="rounded-md bg-hospital-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-hospital-primary-dark"
            >
              Admit
            </button>
            <button
              type="button"
              onClick={(e) => closeCase("discharged", e.currentTarget.form)}
              className="rounded-md bg-hospital-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-hospital-primary-dark"
            >
              Discharge
            </button>
            <button
              type="button"
              onClick={(e) => closeCase("transferred", e.currentTarget.form)}
              className="rounded-md border border-hospital-border px-3 py-1.5 text-xs font-semibold text-hospital-navy hover:bg-hospital-bg"
            >
              Transfer
            </button>
          </div>
        </form>
      )}

      {/* CHANGED: open the full case page */}
      {detailsPath && (
        <Link to={detailsPath} className="mt-auto text-sm font-semibold text-hospital-primary hover:underline">
          View details
        </Link>
      )}
    </article>
  )
}

export default EmergencyCaseCard
