import { toast } from "sonner"

import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  deleteBloodBankPhotoThunk,
  setBloodBankProfileEditing,
  updateBloodBankProfileThunk,
  uploadBloodBankPhotoThunk,
} from "../../../store/slice/bloodBank.slice"
import { BLOOD_BANK_PHOTO_MAX_MB, BLOOD_BANK_PHOTO_TYPES } from "../../../types/type/blood/bloodBankType/BloodBankProfile.type"
import type { BloodBankProfileDetails } from "../../../types/type/blood/bloodBankType/BloodBankProfile.type"
import BloodBankProfileView from "../../../components/bloodDonation/bloodBank/BloodBankProfileView"
import BloodBankProfileForm from "../../../components/bloodDonation/bloodBank/BloodBankProfileForm"

// CHANGED: real profile from the API (layout loads it); mock buildBloodBankProfile and useState removed
const BloodBankProfile = () => {
  const dispatch = useAppDispatch()
  const { profile, profileEditing, isLoading, isError } = useAppSelector((state) => state.bloodBank)

  const saveProfile = async (updated: BloodBankProfileDetails) => {
    const response = await dispatch(updateBloodBankProfileThunk(updated))
    if (updateBloodBankProfileThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not save the profile.")
    }
  }

  // CHANGED: same checks as the backend before uploading
  const pickPhoto = async (file: File) => {
    if (!BLOOD_BANK_PHOTO_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG or WEBP images are allowed.")
      return
    }
    if (file.size > BLOOD_BANK_PHOTO_MAX_MB * 1024 * 1024) {
      toast.error(`Photo must be ${BLOOD_BANK_PHOTO_MAX_MB} MB or less.`)
      return
    }

    const response = await dispatch(uploadBloodBankPhotoThunk(file))
    if (uploadBloodBankPhotoThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not upload the photo.")
    }
  }

  const deletePhoto = async () => {
    const response = await dispatch(deleteBloodBankPhotoThunk())
    if (deleteBloodBankPhotoThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not delete the photo.")
    }
  }

  if (!profile) {
    return <p className="text-sm text-blood-muted">{isError ?? "Loading profile..."}</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">{profileEditing ? "Edit profile" : "Blood bank profile"}</h1>
        <p className="text-sm text-blood-muted">These details show on the public Blood page.</p>
      </div>

      {profileEditing ? (
        <BloodBankProfileForm profile={profile} onSave={saveProfile} onCancel={() => dispatch(setBloodBankProfileEditing(false))} />
      ) : (
        <BloodBankProfileView
          profile={profile}
          isLoading={isLoading}
          onEdit={() => dispatch(setBloodBankProfileEditing(true))}
          onPickPhoto={pickPhoto}
          onDeletePhoto={deletePhoto}
        />
      )}
    </div>
  )
}

export default BloodBankProfile
