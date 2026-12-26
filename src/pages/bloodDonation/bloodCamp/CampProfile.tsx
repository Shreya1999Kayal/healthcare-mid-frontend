import { toast } from "sonner"

import { useAppDispatch, useAppSelector } from "../../../hooks/useRedux"
import {
  cancelCampProfileEdit,
  deleteCampPhotoThunk,
  getCampPartnerBanksThunk,
  setCampProfileErrors,
  setCampProfileField,
  startCampProfileEdit,
  updateCampProfileThunk,
  uploadCampPhotoThunk,
} from "../../../store/slice/campProfile.slice"
import { validateCampProfile } from "../../../services/helper/blood/campHelper/campProfile.helper"
import { BLOOD_BANK_PHOTO_MAX_MB, BLOOD_BANK_PHOTO_TYPES } from "../../../types/type/blood/bloodBankType/BloodBankProfile.type" // same photo rules
import type { CampProfileDetails } from "../../../types/type/blood/campType/CampProfile.type"
import CampProfileView from "../../../components/bloodDonation/bloodCamp/CampProfileView"
import CampProfileForm from "../../../components/bloodDonation/bloodCamp/CampProfileForm"

// CHANGED: real camp profile (layout loads it); same structure as BloodBankProfile
const CampProfile = () => {
  const dispatch = useAppDispatch()
  const { profile, partnerBanks, profileEditing, form, formErrors, isLoading, isError } = useAppSelector((state) => state.campProfile)

  // Edit -> fill the form + load verified blood banks for the dropdown
  const openEdit = () => {
    dispatch(startCampProfileEdit())
    dispatch(getCampPartnerBanksThunk())
  }

  const changeField = (name: keyof CampProfileDetails, value: string) => {
    dispatch(setCampProfileField({ name, value }))
  }

  const saveProfile = async () => {
    if (!form) return
    const found = validateCampProfile(form)
    dispatch(setCampProfileErrors(found))
    if (Object.keys(found).length > 0) return

    const response = await dispatch(updateCampProfileThunk(form))
    if (updateCampProfileThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not save the profile.")
    }
  }

  const pickPhoto = async (file: File) => {
    if (!BLOOD_BANK_PHOTO_TYPES.includes(file.type)) {
      toast.error("Only JPG, PNG or WEBP images are allowed.")
      return
    }
    if (file.size > BLOOD_BANK_PHOTO_MAX_MB * 1024 * 1024) {
      toast.error(`Photo must be ${BLOOD_BANK_PHOTO_MAX_MB} MB or less.`)
      return
    }

    const response = await dispatch(uploadCampPhotoThunk(file))
    if (uploadCampPhotoThunk.fulfilled.match(response)) {
      toast.success(response.payload.message)
    } else {
      toast.error(response.payload?.message ?? "Could not upload the photo.")
    }
  }

  const deletePhoto = async () => {
    const response = await dispatch(deleteCampPhotoThunk())
    if (deleteCampPhotoThunk.fulfilled.match(response)) {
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
        <h1 className="text-2xl font-extrabold text-blood-navy md:text-3xl">{profileEditing ? "Edit profile" : "Camp profile"}</h1>
        <p className="text-sm text-blood-muted">Organiser details and your partner blood bank. These show on the public Blood page.</p>
      </div>

      {profileEditing && form ? (
        <CampProfileForm
          form={form}
          errors={formErrors}
          partnerBanks={partnerBanks}
          isLoading={isLoading}
          onChange={changeField}
          onSave={saveProfile}
          onCancel={() => dispatch(cancelCampProfileEdit())}
        />
      ) : (
        <CampProfileView profile={profile} isLoading={isLoading} onEdit={openEdit} onPickPhoto={pickPhoto} onDeletePhoto={deletePhoto} />
      )}
    </div>
  )
}

export default CampProfile
