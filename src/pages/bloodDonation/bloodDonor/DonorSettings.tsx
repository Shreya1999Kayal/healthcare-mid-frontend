import { useNavigate, useOutletContext } from "react-router-dom"
import { toast } from "sonner"
import DonorPasswordForm from "../../../components/bloodDonation/bloodDonor/DonorPasswordForm"
import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import type { DonorOutletContext } from "../../../types/interface/blood/donorInterface/DonorDashboard.interface"
import type { DonorPasswordValues } from "../../../types/type/blood/donorType/DonorSettings.type"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import { clearAuthState, handleAuthOpenDialog } from "../../../store/slice/auth.slice"
import { changeDonorPasswordThunk } from "../../../store/slice/donorSettings.slice"

const DonorSettings = () => {
  const { donor } = useOutletContext<DonorOutletContext>()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { settingsError } = useAppSelector((state) => state.donorSettings)

  const changePassword = async (values: DonorPasswordValues) => {
    try {
      const response = await dispatch(changeDonorPasswordThunk(values)).unwrap()
      toast.success(response.message || "Password changed. Please login again.")
      dispatch(clearAuthState())
      navigate("/")
      dispatch(handleAuthOpenDialog())
    } catch {
      // The backend error is displayed below.
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">Settings</h1>
        <p className="text-sm text-blood-muted">Account settings for {donor.name}.</p>
      </header>

      {settingsError && <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{settingsError}</p>}

      <div className={`${donorCardClass} grid gap-5 lg:grid-cols-[16rem_1fr]`}>
        <div>
          <h2 className="text-lg font-bold text-blood-navy">Change password</h2>
          <p className="text-sm text-blood-muted">You will be logged out from every device after the change.</p>
        </div>
        <DonorPasswordForm onSubmit={changePassword} />
      </div>
    </section>
  )
}

export default DonorSettings
