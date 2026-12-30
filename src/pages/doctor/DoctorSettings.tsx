import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
// CHANGED: removed this line (the Notifications form is gone)
// import NotificationPreferencesForm from "../../components/doctor/NotificationPreferencesForm"
import PasswordForm from "../../components/doctor/PasswordForm"
import PracticeSettingsForm from "../../components/doctor/PracticeSettingsForm"
import SettingsSection from "../../components/doctor/SettingsSection"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { clearAuthState, handleAuthOpenDialog } from "../../store/slice/auth.slice"
import {
  changeDoctorPasswordThunk,
  getDoctorSettingsThunk,
  updateDoctorSettingsThunk,
} from "../../store/slice/doctor.slice"
import type { ChangePasswordRequest, SettingsUpdateRequest } from "../../types/type/doctorType/DoctorSettings.type"

const DoctorSettings = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  // CHANGED: settings come from Redux (API), no constants
  const { settings, isSettingsLoading, isSettingsSaving, isPasswordSaving, settingsError } = useAppSelector(
    (state) => state.doctor,
  )

  const [message, setMessage] = useState("")

  // CHANGED: load once when the page opens
  useEffect(() => {
    dispatch(getDoctorSettingsThunk())
  }, [dispatch])

  // CHANGED: only the Practice form uses this now
  const saveSettings = async (changed: SettingsUpdateRequest) => {
    if (Object.keys(changed).length === 0) {
      setMessage("No changes to save.")
      return
    }
    try {
      const response = await dispatch(updateDoctorSettingsThunk(changed)).unwrap()
      setMessage(response.message)
    } catch {
      setMessage("")
    }
  }

  // CHANGED: on success the server logged out everywhere, so log out here too and open login
  const changePassword = async (values: ChangePasswordRequest) => {
    setMessage("")
    try {
      const response = await dispatch(changeDoctorPasswordThunk(values)).unwrap()
      toast.success(response.message || "Password changed. Please login again.")
      dispatch(clearAuthState())
      navigate("/")
      dispatch(handleAuthOpenDialog())
    } catch {
      // error is shown from settingsError
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">Settings</h1>
        {/* CHANGED: removed "alerts", since that card is gone */}
        <p className="text-sm text-doctor-muted">Password and practice preferences.</p>
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      {settingsError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {settingsError}
        </p>
      )}

      <SettingsSection title="Change password" description="You will be logged out from every device after the change.">
        <PasswordForm isSaving={isPasswordSaving} onSubmit={changePassword} />
      </SettingsSection>

      {isSettingsLoading && !settings && <p className="text-sm text-doctor-muted">Loading settings...</p>}

      {settings && (
        // CHANGED: removed the Notifications SettingsSection; appointment reminders will go in the Notifications section later
        <SettingsSection title="Practice" description="Control new bookings."> {/* CHANGED: privacy text removed */}
          <PracticeSettingsForm settings={settings} isSaving={isSettingsSaving} onSave={saveSettings} />
        </SettingsSection>
      )}
    </div>
  )
}

export default DoctorSettings
