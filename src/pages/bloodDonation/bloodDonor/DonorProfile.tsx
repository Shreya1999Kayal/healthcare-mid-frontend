import { toast } from "sonner"
import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  deleteDonorProfilePhotoThunk,
  setDonorProfileEditing,
  updateDonorProfileThunk,
  uploadDonorProfilePhotoThunk,
} from "../../../store/slice/donorProfile.slice"
import type { DonorProfileDetails } from "../../../types/type/blood/donorType/DonorProfile.type"
import DonorProfileForm from "../../../components/bloodDonation/bloodDonor/DonorProfileForm"
import DonorProfileView from "../../../components/bloodDonation/bloodDonor/DonorProfileView"

const DonorProfile = () => {
  const dispatch = useAppDispatch()
  const { profile, profileEditing, isLoading, isError } = useAppSelector((state) => state.donorProfile)

  const saveProfile = async (updated: DonorProfileDetails) => {
    const response = await dispatch(updateDonorProfileThunk(updated))
    if (updateDonorProfileThunk.fulfilled.match(response)) toast.success(response.payload.message)
    else toast.error(response.payload?.message ?? "Could not save the profile.")
  }

  const pickPhoto = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG or WEBP images are allowed.")
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Photo must be 4 MB or less.")
      return
    }
    const response = await dispatch(uploadDonorProfilePhotoThunk(file))
    if (uploadDonorProfilePhotoThunk.fulfilled.match(response)) toast.success(response.payload.message)
    else toast.error(response.payload?.message ?? "Could not upload the photo.")
  }

  const deletePhoto = async () => {
    const response = await dispatch(deleteDonorProfilePhotoThunk())
    if (deleteDonorProfilePhotoThunk.fulfilled.match(response)) toast.success(response.payload.message)
    else toast.error(response.payload?.message ?? "Could not delete the photo.")
  }

  if (!profile) return <p className="text-sm text-blood-muted">{isError ?? "Loading profile..."}</p>
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">{profileEditing ? "Edit profile" : "My profile"}</h1>
        <p className="text-sm text-blood-muted">Your name, blood group, city, bio and photo appear to patients. Your phone stays private until a patient pays for a request.</p>
      </div>

      {profileEditing ? (
        <DonorProfileForm profile={profile} onSave={saveProfile} onCancel={() => dispatch(setDonorProfileEditing(false))} />
      ) : null}
      {!profileEditing && (
        <DonorProfileView profile={profile} isLoading={isLoading} onEdit={() => dispatch(setDonorProfileEditing(true))} onPickPhoto={pickPhoto} onDeletePhoto={deletePhoto} />
      )}
    </div>
  )
}

export default DonorProfile
