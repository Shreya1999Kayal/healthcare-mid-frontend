import type { FormEvent } from "react"
import HospitalFormField from "./HospitalFormField"
import HospitalSwitch from "./HospitalSwitch"
import { hospitalFieldClass } from "../../constants/hospitalConstants/hospitalDashboard.constants"
import {
  hospitalLanguageOptions,
  hospitalPreferenceToggles,
  hospitalSlotOptions,
} from "../../constants/hospitalConstants/hospitalSettings.constants"
import { getChangedHospitalSettings, validateHospitalPreferences } from "../../services/helper/hospitalHelper/hospitalSettings.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  setHospitalPreference,
  setHospitalSettingsError,
  setHospitalSettingsMessage,
  updateHospitalSettingsThunk,
} from "../../store/slice/hospitalSettings.slice" // CHANGED
import type { HospitalLanguage } from "../../types/type/hospitalType/HospitalSettings.type"

const inputClass = `${hospitalFieldClass} w-full`

// CHANGED: no props / useState - form values in Redux, sends only what changed (same as PatientPreferencesForm)
const HospitalPreferencesForm = () => {
  const dispatch = useAppDispatch()
  const { settings, preferencesForm, isSettingsSaving } = useAppSelector((state) => state.hospitalSettings)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!settings) return
    const problem = validateHospitalPreferences(preferencesForm)
    if (problem) {
      dispatch(setHospitalSettingsError(problem))
      return
    }
    const changed = getChangedHospitalSettings(preferencesForm, settings)
    if (Object.keys(changed).length === 0) {
      dispatch(setHospitalSettingsMessage("No changes to save."))
      return
    }
    dispatch(updateHospitalSettingsThunk(changed))
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <HospitalFormField label="Slot length">
          <select
            value={preferencesForm.slotMinutes}
            onChange={(e) => dispatch(setHospitalPreference({ slotMinutes: Number(e.target.value) }))} // CHANGED: number
            className={inputClass}
          >
            {hospitalSlotOptions.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </select>
        </HospitalFormField>
        <HospitalFormField label="Max appointments / day" required>
          <input
            type="number"
            min={1}
            max={1000}
            value={preferencesForm.maxAppointmentsPerDay}
            onChange={(e) => dispatch(setHospitalPreference({ maxAppointmentsPerDay: Number(e.target.value) }))} // CHANGED: number
            className={inputClass}
          />
        </HospitalFormField>
        <HospitalFormField label="Language">
          <select
            value={preferencesForm.language}
            onChange={(e) => dispatch(setHospitalPreference({ language: e.target.value as HospitalLanguage }))}
            className={inputClass}
          >
            {hospitalLanguageOptions.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </HospitalFormField>
      </div>

      <ul className="divide-y divide-hospital-border rounded-xl border border-hospital-border">
        {hospitalPreferenceToggles.map((item) => (
          <li key={item.name} className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-hospital-navy">{item.label}</p>
              <p className="text-xs text-hospital-muted">{item.hint}</p>
            </div>
            <HospitalSwitch
              checked={preferencesForm[item.name]}
              label={item.label}
              onChange={() => dispatch(setHospitalPreference({ [item.name]: !preferencesForm[item.name] }))}
            />
          </li>
        ))}
      </ul>

      <button
        type="submit"
        disabled={isSettingsSaving}
        className="w-fit rounded-md bg-hospital-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-hospital-primary-dark disabled:opacity-60"
      >
        {isSettingsSaving ? "Saving..." : "Save settings"}
      </button>
    </form>
  )
}

export default HospitalPreferencesForm
