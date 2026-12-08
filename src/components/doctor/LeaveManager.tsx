// CHANGED: no useState, form comes from Redux through props
import type { FormEvent } from "react"
import { CalendarOff, Trash2 } from "lucide-react"
import DoctorFormField from "./DoctorFormField"
import { ALL_CHAMBERS, doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { getChamberName } from "../../services/helper/doctorHelper/doctorDashboard.helper"
import { formatDateRange, getTodayIso } from "../../services/helper/doctorHelper/doctorSchedule.helper"
import type { LeaveManagerProps } from "../../types/interface/doctorInterface/DoctorSchedule.interface"

const inputClass = `${doctorFieldClass} w-full`

const LeaveManager = ({ leaves, chambers, form, isSaving, onChange, onSubmit, onRemove }: LeaveManagerProps) => {
  const today = getTodayIso() // CHANGED: real today, not mock DOCTOR_TODAY

  const chamberLabel = (chamberId: string) =>
    chamberId === ALL_CHAMBERS ? "All chambers" : getChamberName(chambers, chamberId)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <section className={`${doctorCardClass} flex flex-col gap-4`}>
      <div>
        <h2 className="text-lg font-bold text-doctor-navy">Blocked dates and leave</h2>
        <p className="text-sm text-doctor-muted">No slots are offered on these dates.</p>
      </div>

      {leaves.length === 0 ? (
        <p className="text-sm text-doctor-muted">No leave planned.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {leaves.map((leave) => (
            <li key={leave.id} className="flex items-center justify-between gap-3 rounded-xl border border-doctor-border p-3">
              <div className="flex items-start gap-3">
                <CalendarOff size={18} className="mt-0.5 shrink-0 text-red-500" />
                <div>
                  <p className="text-sm font-semibold text-doctor-navy">{formatDateRange(leave.from, leave.to)}</p>
                  <p className="text-xs text-doctor-muted">
                    {chamberLabel(leave.chamberId)} · {leave.reason}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onRemove(leave.id)}
                aria-label={`Remove leave on ${formatDateRange(leave.from, leave.to)}`}
                className="rounded-md p-2 text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="grid gap-3 border-t border-doctor-border pt-4 sm:grid-cols-2">
        <DoctorFormField label="Chamber">
          <select value={form.chamberId} onChange={(e) => onChange({ name: "chamberId", value: e.target.value })} className={inputClass}>
            <option value={ALL_CHAMBERS}>All chambers</option>
            {chambers.map((chamber) => (
              <option key={chamber.id} value={chamber.id}>
                {chamber.hospital}
              </option>
            ))}
          </select>
        </DoctorFormField>
        <DoctorFormField label="Reason" required>
          <input
            value={form.reason}
            onChange={(e) => onChange({ name: "reason", value: e.target.value })}
            required
            placeholder="Conference, holiday..."
            className={inputClass}
          />
        </DoctorFormField>
        <DoctorFormField label="From" required>
          <input type="date" value={form.from} min={today} onChange={(e) => onChange({ name: "from", value: e.target.value })} required className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="To" required>
          <input
            type="date"
            value={form.to}
            min={form.from || today}
            onChange={(e) => onChange({ name: "to", value: e.target.value })}
            required
            className={inputClass}
          />
        </DoctorFormField>
        <button
          type="submit"
          disabled={isSaving}
          className="w-fit rounded-md border border-doctor-primary px-4 py-2 text-sm font-semibold text-doctor-primary-dark hover:bg-doctor-bg-soft disabled:opacity-60"
        >
          Block dates
        </button>
      </form>
    </section>
  )
}

export default LeaveManager
