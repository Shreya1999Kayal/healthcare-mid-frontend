import { useState } from "react"
import type { FormEvent } from "react" // CHANGED: ChangeEvent removed
import AvailabilitySwitch from "./AvailabilitySwitch"
import { practiceSwitches } from "../../constants/doctorConstants/doctorSettings.constants" // CHANGED
import { getChangedSettings } from "../../services/helper/doctorHelper/doctorSettings.helper"
import type { PracticeSettingsFormProps } from "../../types/interface/doctorInterface/DoctorSettings.interface"
import type { BooleanSettingKey, PracticeSettings } from "../../types/type/doctorType/DoctorSettings.type" // CHANGED

const PracticeSettingsForm = ({ settings, isSaving, onSave }: PracticeSettingsFormProps) => {
  // CHANGED: no fee / consultation type here (they are on Profile)
  // CHANGED: slotDuration and language removed (slot length is set per chamber in Schedule)
  const [form, setForm] = useState<PracticeSettings>({
    acceptNewPatients: settings.acceptNewPatients,
    showPhone: settings.showPhone,
    showEmail: settings.showEmail,
  })

  const toggle = (key: BooleanSettingKey) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key as keyof PracticeSettings] }))
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSave(getChangedSettings(form, settings))
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-5">
      <ul className="divide-y divide-doctor-border rounded-xl border border-doctor-border">
        {practiceSwitches.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-doctor-navy">{item.label}</p>
              <p className="text-xs text-doctor-muted">{item.hint}</p>
            </div>
            <AvailabilitySwitch
              checked={Boolean(form[item.key as keyof PracticeSettings])}
              label={item.label}
              onChange={() => toggle(item.key)}
            />
          </li>
        ))}
      </ul>

      <button
        type="submit"
        disabled={isSaving}
        className="w-fit rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? "Saving..." : "Save settings"}
      </button>
    </form>
  )
}

export default PracticeSettingsForm
