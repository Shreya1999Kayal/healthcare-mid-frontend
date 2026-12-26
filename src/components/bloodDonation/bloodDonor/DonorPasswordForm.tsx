import type { FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import { donorFieldClass, donorPrimaryButtonClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { DONOR_PASSWORD_HINT, donorPasswordFields } from "../../../constants/blood/donorConstants/donorSettings.constants"
import { validateDonorPassword } from "../../../services/helper/blood/donorHelper/donorSettings.helper"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  setDonorPasswordError,
  setDonorPasswordField,
  toggleDonorShowPasswords,
} from "../../../store/slice/donorSettings.slice"
import type { DonorPasswordValues } from "../../../types/type/blood/donorType/DonorSettings.type"

const DonorPasswordForm = ({ onSubmit }: { onSubmit: (values: DonorPasswordValues) => void }) => {
  const dispatch = useAppDispatch()
  const { passwordForm, passwordError, showPasswords, isPasswordSaving } = useAppSelector((state) => state.donorSettings)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const error = validateDonorPassword(passwordForm)
    if (error) {
      dispatch(setDonorPasswordError(error))
      return
    }
    onSubmit(passwordForm)
  }

  return (
    <form onSubmit={submit} className="flex max-w-md flex-col gap-4" noValidate>
      {donorPasswordFields.map((field) => (
        <label key={field.name} className="flex flex-col gap-1.5 text-sm font-semibold text-blood-navy">
          {field.label} <span className="text-red-600">*</span>
          <input
            type={showPasswords ? "text" : "password"}
            name={field.name}
            autoComplete={field.name === "currentPassword" ? "current-password" : "new-password"}
            value={passwordForm[field.name]}
            onChange={(event) => dispatch(setDonorPasswordField({ name: field.name, value: event.target.value }))}
            className={`${donorFieldClass} w-full font-normal`}
          />
        </label>
      ))}

      <button type="button" onClick={() => dispatch(toggleDonorShowPasswords())} className="flex w-fit items-center gap-2 text-sm font-semibold text-blood-primary-dark">
        {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
        {showPasswords ? "Hide passwords" : "Show passwords"}
      </button>
      <p className="text-xs text-blood-muted">{DONOR_PASSWORD_HINT}</p>
      {passwordError && <p className="text-sm font-semibold text-red-600" role="alert">{passwordError}</p>}
      <button type="submit" disabled={isPasswordSaving} className={`${donorPrimaryButtonClass} w-fit disabled:opacity-60`}>
        {isPasswordSaving ? "Changing…" : "Change password"}
      </button>
    </form>
  )
}

export default DonorPasswordForm
