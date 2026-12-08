// CHANGED: no useState, form comes from Redux through props
import type { FormEvent } from "react"
import DoctorFormField from "./DoctorFormField"
import { doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { slotLengths, weekDays } from "../../constants/doctorConstants/doctorSchedule.constants"
import { buildSlots, formatTimeRange } from "../../services/helper/doctorHelper/doctorSchedule.helper"
import type { WeeklyScheduleFormProps } from "../../types/interface/doctorInterface/DoctorSchedule.interface"

const inputClass = `${doctorFieldClass} w-full`

const WeeklyScheduleForm = ({ form, isNew, isSaving, onToggleDay, onChange, onSubmit }: WeeklyScheduleFormProps) => {
  const slotCount = buildSlots(form.start, form.end, form.slotMinutes).length

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit() // CHANGED: checks happen in the page (helper)
  }

  return (
    <form onSubmit={handleSubmit} className={`${doctorCardClass} flex flex-col gap-4`}>
      <div>
        <h2 className="text-lg font-bold text-doctor-navy">Weekly schedule</h2>
        <p className="text-sm text-doctor-muted">
          {isNew ? "No schedule yet. Add the days and hours you sit here." : "Days and hours you sit at this chamber."}
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-doctor-navy">Days</p>
        <div className="flex flex-wrap gap-2">
          {weekDays.map((day) => {
            const active = form.days.includes(day)
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleDay(day)}
                className={`w-14 rounded-md border py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-doctor-primary bg-doctor-primary text-white"
                    : "border-doctor-border bg-white text-doctor-navy hover:bg-doctor-bg"
                }`}
              >
                {day}
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <DoctorFormField label="Start time" required>
          <input type="time" value={form.start} onChange={(e) => onChange({ name: "start", value: e.target.value })} required className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="End time" required>
          <input type="time" value={form.end} onChange={(e) => onChange({ name: "end", value: e.target.value })} required className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="Slot length">
          <select
            value={form.slotMinutes}
            onChange={(e) => onChange({ name: "slotMinutes", value: Number(e.target.value) })}
            className={inputClass}
          >
            {slotLengths.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </select>
        </DoctorFormField>
      </div>

      {slotCount > 0 && (
        <p className="text-sm text-doctor-muted">
          {slotCount} slots per day · {formatTimeRange(form.start, form.end)}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="w-fit rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:opacity-60"
      >
        {isSaving ? "Saving..." : isNew ? "Add schedule" : "Save schedule"}
      </button>
    </form>
  )
}

export default WeeklyScheduleForm
