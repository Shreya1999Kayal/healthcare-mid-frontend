import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import AvailabilitySwitch from "./AvailabilitySwitch"
import DoctorFormField from "./DoctorFormField"
import { doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { languageOptions, practiceSwitches, slotDurationOptions } from "../../constants/doctorConstants/doctorSettings.constants"
import { getChangedSettings } from "../../services/helper/doctorHelper/doctorSettings.helper"
import type { PracticeSettingsFormProps } from "../../types/interface/doctorInterface/DoctorSettings.interface"
import type { AppLanguage, BooleanSettingKey, PracticeSettings, SlotDuration } from "../../types/type/doctorType/DoctorSettings.type"

const inputClass = `${doctorFieldClass} w-full`

const PracticeSettingsForm = ({ settings, isSaving, onSave }: PracticeSettingsFormProps) => {
  // CHANGED: no fee / consultation type here (they are on Profile)
  const [form, setForm] = useState<PracticeSettings>({
    acceptNewPatients: settings.acceptNewPatients,
    slotDuration: settings.slotDuration,
    showPhone: settings.showPhone,
    showEmail: settings.showEmail,
    language: settings.language,
  })

  const toggle = (key: BooleanSettingKey) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key as keyof PracticeSettings] }))
  }

  // select gives a string, slot duration must go as a number
  const handleSlotChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, slotDuration: Number(e.target.value) as SlotDuration }))
  }

  const handleLanguageChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, language: e.target.value as AppLanguage }))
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

      <div className="grid gap-4 sm:grid-cols-2">
        <DoctorFormField label="Slot duration">
          <select name="slotDuration" value={form.slotDuration} onChange={handleSlotChange} className={inputClass}>
            {slotDurationOptions.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </select>
        </DoctorFormField>

        <DoctorFormField label="Language">
          <select name="language" value={form.language} onChange={handleLanguageChange} className={inputClass}>
            {languageOptions.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </DoctorFormField>
      </div>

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
