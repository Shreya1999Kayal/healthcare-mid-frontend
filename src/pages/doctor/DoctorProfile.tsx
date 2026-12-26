import { useEffect, useState } from "react"
import ProfileForm from "../../components/doctor/ProfileForm"
import ProfileView from "../../components/doctor/ProfileView"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import {
  deleteDoctorPhotoThunk,
  getDoctorProfileThunk,
  updateDoctorProfileThunk,
  uploadDoctorPhotoThunk,
} from "../../store/slice/doctor.slice"
import { toProfileUpdateRequest } from "../../services/helper/doctorHelper/doctorProfile.helper"
import type { ProfileFormValues } from "../../types/type/doctorType/DoctorProfile.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const DoctorProfile = () => {
  const dispatch = useAppDispatch()
  // CHANGED: profile comes from Redux (API), no dummy constants
  const { profile, isProfileLoading, isProfileSaving, isPhotoLoading, profileError } = useAppSelector(
    (state) => state.doctor,
  )

  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState("")

  // CHANGED: load once when the page opens
  useEffect(() => {
    dispatch(getDoctorProfileThunk())
  }, [dispatch])

  // CHANGED: stays on the form if it failed (error shown from profileError)
  const saveProfile = async (values: ProfileFormValues) => {
    try {
      const response = await dispatch(updateDoctorProfileThunk(toProfileUpdateRequest(values))).unwrap()
      setEditing(false)
      setMessage(response.message)
    } catch {
      setMessage("")
    }
  }

  const uploadPhoto = async (file: File) => {
    try {
      const response = await dispatch(uploadDoctorPhotoThunk(file)).unwrap()
      setMessage(response.message)
    } catch {
      setMessage("")
    }
  }

  const deletePhoto = async () => {
    if (!(await confirmAction("Remove your profile photo?"))) return // CHANGED: themed dialog
    try {
      const response = await dispatch(deleteDoctorPhotoThunk()).unwrap()
      setMessage(response.message)
    } catch {
      setMessage("")
    }
  }

  const startEditing = () => {
    setMessage("")
    setEditing(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-doctor-navy md:text-3xl">{editing ? "Edit profile" : "My profile"}</h1>
        <p className="text-sm text-doctor-muted">Your details as patients see them.</p>
      </div>

      {message && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {message}
        </p>
      )}

      {profileError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {profileError}
        </p>
      )}

      {isProfileLoading && !profile && <p className="text-sm text-doctor-muted">Loading profile...</p>}

      {profile &&
        (editing ? (
          <ProfileForm
            profile={profile}
            isSaving={isProfileSaving}
            isPhotoLoading={isPhotoLoading}
            onSave={saveProfile}
            onPhotoUpload={uploadPhoto}
            onPhotoDelete={deletePhoto}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <ProfileView profile={profile} onEdit={startEditing} />
        ))}
    </div>
  )
}
export default DoctorProfile
