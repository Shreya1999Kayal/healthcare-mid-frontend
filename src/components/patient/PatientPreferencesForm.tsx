import type { FormEvent } from "react"
import PatientFormField from "./PatientFormField"
import { patientFieldClass, patientPrimaryButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { patientLanguageOptions, patientPreferenceSwitches } from "../../constants/patientConstants/patientSettings.constants"
import { getChangedPatientSettings } from "../../services/helper/patientHelper/patientSettings.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  setPatientPreference,
  setPatientSettingsMessage,
  updatePatientSettingsThunk,
} from "../../store/slice/patientSettings.slice"
import type { PatientLanguage } from "../../types/type/patientType/PatientSettings.type"

// CHANGED: new file, same as doctor PracticeSettingsForm (send only what changed)
const PatientPreferencesForm = () => {
  const dispatch = useAppDispatch()
  const { settings, preferencesForm, isSettingsSaving } = useAppSelector((state) => state.patientSettings)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!settings) return
    const changed = getChangedPatientSettings(preferencesForm, settings)
    if (Object.keys(changed).length === 0) {
      dispatch(setPatientSettingsMessage("No changes to save."))
      return
    }
    dispatch(updatePatientSettingsThunk(changed))
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-5">
      <ul className="divide-y divide-patient-border rounded-xl border border-patient-border">
        {patientPreferenceSwitches.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-patient-navy">{item.label}</p>
              <p className="text-xs text-patient-muted">{item.hint}</p>
            </div>
            <input
              type="checkbox"
              checked={preferencesForm[item.key]}
              onChange={() => dispatch(setPatientPreference({ [item.key]: !preferencesForm[item.key] }))}
              className="h-4 w-4 accent-patient-primary"
            />
          </li>
        ))}
      </ul>

      <PatientFormField label="Language" className="max-w-xs">
        <select
          value={preferencesForm.language}
          onChange={(e) => dispatch(setPatientPreference({ language: e.target.value as PatientLanguage }))}
          className={patientFieldClass}
        >
          {patientLanguageOptions.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </PatientFormField>

      <button type="submit" disabled={isSettingsSaving} className={`${patientPrimaryButtonClass} w-fit disabled:opacity-60`}>
        {isSettingsSaving ? "Saving..." : "Save preferences"}
      </button>
    </form>
  )
}

export default PatientPreferencesForm
