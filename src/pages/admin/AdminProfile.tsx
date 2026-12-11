import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import type { ChangeEvent, FormEvent } from "react"
import AdminAvatar from "../../components/admin/AdminAvatar"
import { adminCardClass, adminFieldClass } from "../../constants/adminConstants/adminDashboard.constants"
// CHANGED: removed ADMIN_LOGIN_PATH import (no admin login page any more)
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { clearAuthState } from "../../store/slice/auth.slice"
import {
  changeAdminPasswordThunk,
  deleteAdminPhotoThunk,
  resetAdminProfile,
  setAdminName,
  setAdminPasswordError,
  setAdminPasswordField,
  updateAdminPhotoThunk,
  updateAdminProfileThunk,
} from "../../store/slice/adminProfile.slice"
import type { AdminChangePasswordRequest } from "../../types/type/adminType/AdminDashboard.type"

// CHANGED: new page. Profile is loaded by AdminLayout, so no fetch here. No useState (forms are in the slice)
const passwordFields: { name: keyof AdminChangePasswordRequest; label: string }[] = [
  { name: "currentPassword", label: "Current password" },
  { name: "newPassword", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
]

const buttonClass = "rounded-md bg-admin-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"

const AdminProfile = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { profile, nameInput, passwordForm, passwordError, isLoading, isSaving, isError } = useAppSelector(
    (state) => state.adminProfile,
  )

  // uploads right away when a photo is chosen (like patient)
  const choosePhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = "" // so the same file can be chosen again
    if (!file) return

    const data = new FormData()
    data.append("photo", file)

    const response = await dispatch(updateAdminPhotoThunk(data))
    if (updateAdminPhotoThunk.fulfilled.match(response)) toast.success(response.payload.message)
    else toast.error(response.payload?.message ?? "Could not upload the photo.")
  }

  const removePhoto = async () => {
    const response = await dispatch(deleteAdminPhotoThunk())
    if (deleteAdminPhotoThunk.fulfilled.match(response)) toast.success(response.payload.message)
    else toast.error(response.payload?.message ?? "Could not remove the photo.")
  }

  const saveName = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const response = await dispatch(updateAdminProfileThunk(nameInput.trim()))
    if (updateAdminProfileThunk.fulfilled.match(response)) toast.success(response.payload.message)
    else toast.error(response.payload?.message ?? "Could not update the profile.")
  }

  // on success the server logged out everywhere -> clear auth and go to admin login (same as patient)
  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      dispatch(setAdminPasswordError("New password and confirm password do not match."))
      return
    }

    const response = await dispatch(changeAdminPasswordThunk(passwordForm))
    if (changeAdminPasswordThunk.fulfilled.match(response)) {
      toast.success(response.payload.message || "Password changed. Please login again.")
      dispatch(resetAdminProfile())
      dispatch(clearAuthState())
      navigate("/") // CHANGED: was ADMIN_LOGIN_PATH; admin logs in again from the common login dialog
    } else {
      toast.error(response.payload?.message ?? "Could not change the password.")
    }
  }

  if (isLoading && !profile) return <p className="text-sm text-admin-muted">Loading profile...</p>

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-admin-text md:text-3xl">Profile</h1>
        <p className="text-sm text-admin-muted">Your photo, name and password.</p>
      </div>

      {isError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600" role="alert">
          {isError}
        </p>
      )}

      {/* Profile card */}
      <section className={`${adminCardClass} flex flex-col gap-5`}>
        <div className="flex flex-wrap items-center gap-4">
          <AdminAvatar name={profile?.name ?? "Admin"} photo={profile?.photo} className="h-20 w-20 text-xl" />
          <div className="flex flex-wrap gap-2">
            <label className={`${buttonClass} cursor-pointer`}>
              {profile?.photo ? "Change photo" : "Choose photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={choosePhoto} disabled={isSaving} />
            </label>
            {profile?.photo && (
              <button type="button" onClick={removePhoto} disabled={isSaving} className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 disabled:opacity-60">
                Remove photo
              </button>
            )}
          </div>
        </div>

        <form onSubmit={saveName} className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-semibold text-admin-text">
            Name
            <input
              value={nameInput}
              onChange={(e) => dispatch(setAdminName(e.target.value))}
              className={adminFieldClass}
              minLength={2}
              maxLength={50}
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-admin-text">
            Email
            <input value={profile?.email ?? ""} readOnly className={`${adminFieldClass} bg-admin-bg`} />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-admin-text">
            Phone
            <input value={profile?.phone ?? ""} readOnly className={`${adminFieldClass} bg-admin-bg`} />
          </label>
          <div className="flex items-end">
            <button type="submit" disabled={isSaving || nameInput.trim() === profile?.name} className={buttonClass}>
              Save
            </button>
          </div>
        </form>
      </section>

      {/* Change password card */}
      <section className={adminCardClass}>
        <h2 className="text-lg font-bold text-admin-text">Change password</h2>
        <p className="mb-4 text-sm text-admin-muted">You will be logged out from every device after the change.</p>

        <form onSubmit={changePassword} className="grid gap-4 md:grid-cols-3">
          {passwordFields.map(({ name, label }) => (
            <label key={name} className="flex flex-col gap-1 text-sm font-semibold text-admin-text">
              {label}
              <input
                type="password"
                value={passwordForm[name]}
                onChange={(e) => dispatch(setAdminPasswordField({ name, value: e.target.value }))}
                className={adminFieldClass}
                required
              />
            </label>
          ))}

          {passwordError && <p className="text-sm font-semibold text-red-600 md:col-span-3">{passwordError}</p>}

          <div className="md:col-span-3">
            <button type="submit" disabled={isSaving} className={buttonClass}>
              Update
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AdminProfile
