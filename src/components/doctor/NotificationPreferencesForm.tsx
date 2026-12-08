import { useState } from "react"
import AvailabilitySwitch from "./AvailabilitySwitch"
import { notificationSwitches } from "../../constants/doctorConstants/doctorSettings.constants"
import { getChangedSettings } from "../../services/helper/doctorHelper/doctorSettings.helper"
import type { NotificationPreferencesFormProps } from "../../types/interface/doctorInterface/DoctorSettings.interface"
import type { BooleanSettingKey, NotificationSettings } from "../../types/type/doctorType/DoctorSettings.type"

const NotificationPreferencesForm = ({ settings, isSaving, onSave }: NotificationPreferencesFormProps) => {
  // CHANGED: start from the saved settings (API)
  const [form, setForm] = useState<NotificationSettings>({
    emailNotifications: settings.emailNotifications,
    smsNotifications: settings.smsNotifications,
    appointmentReminders: settings.appointmentReminders,
  })

  const toggle = (key: BooleanSettingKey) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key as keyof NotificationSettings] }))
  }

  // CHANGED: send only what changed
  const save = () => {
    onSave(getChangedSettings(form, settings))
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="divide-y divide-doctor-border rounded-xl border border-doctor-border">
        {notificationSwitches.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-doctor-navy">{item.label}</p>
              <p className="text-xs text-doctor-muted">{item.hint}</p>
            </div>
            <AvailabilitySwitch
              checked={form[item.key as keyof NotificationSettings]}
              label={item.label}
              onChange={() => toggle(item.key)}
            />
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={save}
        disabled={isSaving}
        className="w-fit rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? "Saving..." : "Save preferences"}
      </button>
    </div>
  )
}

export default NotificationPreferencesForm
