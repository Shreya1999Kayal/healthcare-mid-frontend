import { useEffect } from "react" // CHANGED: useState removed, data and edit mode come from Redux
import { toast } from "sonner" // CHANGED: show API messages
import HospitalProfileForm from "../../components/hospital/HospitalProfileForm"
import HospitalProfileView from "../../components/hospital/HospitalProfileView"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  addHospitalPhotosThunk,
  deleteHospitalPhotoThunk,
  getHospitalProfileThunk,
  setProfileEditing,
  updateHospitalProfileThunk,
} from "../../store/slice/hospital.slice" // CHANGED
import { toHospitalPhotosFormData } from "../../services/helper/hospitalHelper/hospitalProfile.helper" // CHANGED
import type { HospitalProfilePayload } from "../../types/type/hospitalType/HospitalProfile.type" // CHANGED

const HospitalProfile = () => {
  const dispatch = useAppDispatch() // CHANGED
  const { profile, profileEditing, isLoading } = useAppSelector((state) => state.hospital) // CHANGED: real profile from the API

  // CHANGED: load when the page opens; back to view mode when leaving the page
  useEffect(() => {
    dispatch(getHospitalProfileThunk())
    return () => {
      dispatch(setProfileEditing(false))
    }
  }, [dispatch])

  // CHANGED: saves on the backend (reducer switches back to view mode)
  const saveProfile = async (payload: HospitalProfilePayload) => {
    const response = await dispatch(updateHospitalProfileThunk(payload))
    if (updateHospitalProfileThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not update the profile.")
    }
  }

  // CHANGED: uploads to Cloudinary through the backend
  const addPhotos = async (files: File[]) => {
    const response = await dispatch(addHospitalPhotosThunk(toHospitalPhotosFormData(files)))
    if (addHospitalPhotosThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not add the photos.") // e.g. more than 5 photos
    }
  }

  // CHANGED
  const deletePhoto = async (photoId: string) => {
    const response = await dispatch(deleteHospitalPhotoThunk(photoId))
    if (deleteHospitalPhotoThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the photo.")
    }
  }

  // CHANGED: nothing to show until the API answers
  if (!profile) {
    return <p className="text-sm text-hospital-muted">{isLoading ? "Loading profile..." : "Could not load the profile."}</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">{profileEditing ? "Edit profile" : "Hospital profile"}</h1>
        <p className="text-sm text-hospital-muted">Your hospital details as patients see them.</p>
      </div>

      {profileEditing ? (
        <HospitalProfileForm
          profile={profile}
          onSave={saveProfile}
          onCancel={() => dispatch(setProfileEditing(false))}
          onAddPhotos={addPhotos}
          onDeletePhoto={deletePhoto}
        />
      ) : (
        <HospitalProfileView profile={profile} onEdit={() => dispatch(setProfileEditing(true))} />
      )}
    </div>
  )
}

export default HospitalProfile
