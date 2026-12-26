import { useNavigate, useOutletContext } from "react-router-dom" // CHANGED: + useNavigate
import { toast } from "sonner" // CHANGED

import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import type { BloodBankPasswordValues } from "../../../types/type/blood/bloodBankType/BloodBankSettings.type" // CHANGED
import BloodBankSettingsSection from "../../../components/bloodDonation/bloodBank/BloodBankSettingsSection"
import BloodBankPasswordForm from "../../../components/bloodDonation/bloodBank/BloodBankPasswordForm"
import LowStockLimitForm from "../../../components/bloodDonation/bloodBank/LowStockLimitForm"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux" // CHANGED
import { clearAuthState, handleAuthOpenDialog } from "../../../store/slice/auth.slice" // CHANGED
import { changeBloodBankPasswordThunk } from "../../../store/slice/bloodBankSettings.slice" // CHANGED

const BloodSettings = () => {
  const { bank, lowStockLimit, onChangeLowStockLimit } = useOutletContext<BloodBankOutletContext>()
  const dispatch = useAppDispatch() // CHANGED
  const navigate = useNavigate() // CHANGED
  const { settingsError } = useAppSelector((state) => state.bloodBankSettings) // CHANGED: API error

  // CHANGED: on success the server logged out everywhere, so log out here too and open login (same as hospital)
  // leaving the dashboard unmounts BloodBankLayout, which also closes the socket
  const changePassword = async (values: BloodBankPasswordValues) => {
    try {
      const response = await dispatch(changeBloodBankPasswordThunk(values)).unwrap()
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
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Settings</h1>
        <p className="text-sm text-blood-muted">Account and stock limit for {bank.name}.</p>
      </div>

      {/* CHANGED: API error (e.g. "Current password is incorrect.") */}
      {settingsError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {settingsError}
        </p>
      )}

      {/* CHANGED: description says what happens after the change */}
      <BloodBankSettingsSection title="Change password" description="You will be logged out from every device after the change.">
        <BloodBankPasswordForm onSubmit={changePassword} />
      </BloodBankSettingsSection>

      {/* Saved in BloodBankLayout, so Inventory and Dashboard use the new limit straight away */}
      <BloodBankSettingsSection title="Low-stock limit" description="A blood group shows 'Low stock' at or below this many available units.">
        <LowStockLimitForm limit={lowStockLimit} onSave={onChangeLowStockLimit} />
      </BloodBankSettingsSection>
    </div>
  )
}

export default BloodSettings
