import { useNavigate, useOutletContext } from "react-router-dom"
import { toast } from "sonner"

import type { BloodBankOutletContext } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"
import type { BloodBankPasswordValues } from "../../../types/type/blood/bloodBankType/BloodBankSettings.type"
import BloodBankSettingsSection from "../../../components/bloodDonation/bloodBank/BloodBankSettingsSection"
import BloodBankPasswordForm from "../../../components/bloodDonation/bloodBank/BloodBankPasswordForm"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { clearAuthState, handleAuthOpenDialog } from "../../../store/slice/auth.slice"
import { changeBloodBankPasswordThunk } from "../../../store/slice/bloodBankSettings.slice"

// CHANGED: new camp-only Settings page - only Change password (camp has no inventory, so no Low-stock limit card)
// reuses the blood bank password form + slice, backend route already allows the camp role
const CampSettings = () => {
  const { bank } = useOutletContext<BloodBankOutletContext>()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { settingsError } = useAppSelector((state) => state.bloodBankSettings)

  // server logs out everywhere, so log out here too and open login (same as BloodSettings)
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
        <p className="text-sm text-blood-muted">Account settings for {bank.name}.</p>
      </div>

      {settingsError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {settingsError}
        </p>
      )}

      <BloodBankSettingsSection title="Change password" description="You will be logged out from every device after the change.">
        <BloodBankPasswordForm onSubmit={changePassword} />
      </BloodBankSettingsSection>
    </div>
  )
}

export default CampSettings
