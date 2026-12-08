import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { LogOut } from "lucide-react"
import { toast } from "sonner"
import PatientSettingsSection from "../../components/patient/PatientSettingsSection" // CHANGED
import PatientPasswordForm from "../../components/patient/PatientPasswordForm" // CHANGED
import PatientPreferencesForm from "../../components/patient/PatientPreferencesForm" // CHANGED
import { patientCardClass, patientDangerButtonClass } from "../../constants/patientConstants/patientDashboard.constants"
import { useLogout } from "../../hooks/useLogout"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { clearAuthState, handleAuthOpenDialog } from "../../store/slice/auth.slice" // CHANGED
import { changePatientPasswordThunk, getPatientSettingsThunk } from "../../store/slice/patientSettings.slice" // CHANGED
import type { PatientChangePasswordRequest } from "../../types/type/patientType/PatientSettings.type"

const Settings = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const logout = useLogout()

  // CHANGED: everything from Redux (API), no useState / mock settings
  const { settings, isSettingsLoading, settingsError, settingsMessage } = useAppSelector((state) => state.patientSettings)

  // CHANGED: load once when the page opens
  useEffect(() => {
    dispatch(getPatientSettingsThunk())
  }, [dispatch])

  // CHANGED: on success the server logged out everywhere, so log out here too and open login (same as doctor)
  const changePassword = async (values: PatientChangePasswordRequest) => {
    try {
      const response = await dispatch(changePatientPasswordThunk(values)).unwrap()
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
        <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Settings</h1>
        {/* CHANGED: notifications card removed (reminders go in the Notifications section later) */}
        <p className="text-sm text-patient-muted">Password, preferences and log out.</p>
      </div>

      {settingsMessage && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {settingsMessage}
        </p>
      )}

      {settingsError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {settingsError}
        </p>
      )}

      <PatientSettingsSection title="Change password" description="You will be logged out from every device after the change.">
        <PatientPasswordForm onSubmit={changePassword} />
      </PatientSettingsSection>

      {isSettingsLoading && !settings && <p className="text-sm text-patient-muted">Loading settings...</p>}

      {/* CHANGED: shown only when the profile exists (settings are saved inside the patient profile) */}
      {settings && (
        <PatientSettingsSection title="Preferences" description="Language and who can see your records.">
          <PatientPreferencesForm />
        </PatientSettingsSection>
      )}

      {/* kept from the old page */}
      <section className={`${patientCardClass} flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <h2 className="text-lg font-bold text-patient-navy">Log out</h2>
          <p className="text-sm text-patient-muted">You will need to log in again to see contacts and book.</p>
        </div>
        <button type="button" onClick={logout} className={patientDangerButtonClass}>
          <LogOut size={16} /> Log out
        </button>
      </section>
    </div>
  )
}

export default Settings
