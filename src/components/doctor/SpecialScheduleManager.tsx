// CHANGED: no useState, form comes from Redux through props
import type { FormEvent } from "react"
import { CalendarCog, Trash2 } from "lucide-react"
import DoctorFormField from "./DoctorFormField"
import { doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { formatIsoDate } from "../../services/helper/doctorHelper/doctorDashboard.helper"
import { formatTimeRange, getTodayIso } from "../../services/helper/doctorHelper/doctorSchedule.helper"
import type { SpecialScheduleManagerProps } from "../../types/interface/doctorInterface/DoctorSchedule.interface"

const inputClass = `${doctorFieldClass} w-full`

const SpecialScheduleManager = ({ specials, form, isSaving, onChange, onSubmit, onRemove }: SpecialScheduleManagerProps) => {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <section className={`${doctorCardClass} flex flex-col gap-4`}>
      <div>
        <h2 className="text-lg font-bold text-doctor-navy">Special schedules</h2>
        <p className="text-sm text-doctor-muted">One-day changes to your hours at this chamber.</p>
      </div>

      {specials.length === 0 ? (
        <p className="text-sm text-doctor-muted">No special days added.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {specials.map((special) => (
            <li key={special.id} className="flex items-center justify-between gap-3 rounded-xl border border-doctor-border p-3">
              <div className="flex items-start gap-3">
                <CalendarCog size={18} className="mt-0.5 shrink-0 text-doctor-primary-dark" />
                <div>
                  <p className="text-sm font-semibold text-doctor-navy">
                    {formatIsoDate(special.date)} · {formatTimeRange(special.start, special.end)}
                  </p>
                  <p className="text-xs text-doctor-muted">{special.note}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onRemove(special.id)}
                aria-label={`Remove special schedule on ${formatIsoDate(special.date)}`}
                className="rounded-md p-2 text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="grid gap-3 border-t border-doctor-border pt-4 sm:grid-cols-3">
        <DoctorFormField label="Date" required>
          <input type="date" value={form.date} min={getTodayIso()} onChange={(e) => onChange({ name: "date", value: e.target.value })} required className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="Start" required>
          <input type="time" value={form.start} onChange={(e) => onChange({ name: "start", value: e.target.value })} required className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="End" required>
          <input type="time" value={form.end} onChange={(e) => onChange({ name: "end", value: e.target.value })} required className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="Note" required className="sm:col-span-3">
          <input
            value={form.note}
            onChange={(e) => onChange({ name: "note", value: e.target.value })}
            required
            placeholder="Why the hours change"
            className={inputClass}
          />
        </DoctorFormField>
        <button
          type="submit"
          disabled={isSaving}
          className="w-fit rounded-md border border-doctor-primary px-4 py-2 text-sm font-semibold text-doctor-primary-dark hover:bg-doctor-bg-soft disabled:opacity-60"
        >
          Add special day
        </button>
      </form>
    </section>
  )
}

export default SpecialScheduleManager
