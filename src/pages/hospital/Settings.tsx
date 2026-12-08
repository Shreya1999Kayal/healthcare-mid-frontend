import { useEffect } from "react"
import { useNavigate, useOutletContext } from "react-router-dom"
import { toast } from "sonner" // CHANGED
import HospitalPasswordForm from "../../components/hospital/HospitalPasswordForm"
import HospitalPreferencesForm from "../../components/hospital/HospitalPreferencesForm"
import HospitalSettingsSection from "../../components/hospital/HospitalSettingsSection"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { clearAuthState, handleAuthOpenDialog } from "../../store/slice/auth.slice" // CHANGED
import { changeHospitalPasswordThunk, getHospitalSettingsThunk } from "../../store/slice/hospitalSettings.slice" // CHANGED
import type { HospitalOutletContext } from "../../types/interface/hospitalInterface/HospitalDashboard.interface"
import type { HospitalChangePasswordRequest } from "../../types/type/hospitalType/HospitalSettings.type"

const Settings = () => {
  const { hospital } = useOutletContext<HospitalOutletContext>()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  // CHANGED: everything from Redux (API), useState(initialHospitalPreferences) removed
  const { settings, isSettingsLoading, settingsError, settingsMessage } = useAppSelector((state) => state.hospitalSettings)

  // CHANGED: load once when the page opens
  useEffect(() => {
    dispatch(getHospitalSettingsThunk())
  }, [dispatch])

  // CHANGED: on success the server logged out everywhere, so log out here too and open login (same as doctor / patient)
  const changePassword = async (values: HospitalChangePasswordRequest) => {
    try {
      const response = await dispatch(changeHospitalPasswordThunk(values)).unwrap()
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
        <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Settings</h1>
        <p className="text-sm text-hospital-muted">Account and booking defaults for {hospital.name}.</p>
      </div>

      {/* CHANGED: API messages */}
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

      <HospitalSettingsSection title="Change password" description="You will be logged out from every device after the change.">
        <HospitalPasswordForm onSubmit={changePassword} />
      </HospitalSettingsSection>

      {isSettingsLoading && !settings && <p className="text-sm text-hospital-muted">Loading settings...</p>}

      {/* CHANGED: shown only after the saved settings load */}
      {settings && (
        <HospitalSettingsSection title="Hospital preferences" description="Used for new appointments and online booking.">
          <HospitalPreferencesForm />
        </HospitalSettingsSection>
      )}
    </div>
  )
}

export default Settings
