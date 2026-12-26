import type { ChangeEvent, FormEvent } from "react"
import { useOutletContext } from "react-router-dom"
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react"
import PatientAvatar from "../../components/patient/PatientAvatar"
import PatientFormField from "../../components/patient/PatientFormField"
import {
  patientCardClass,
  patientDangerButtonClass,
  patientFieldClass,
  patientGenderOptions,
  patientOutlineButtonClass,
  patientPrimaryButtonClass,
} from "../../constants/patientConstants/patientDashboard.constants"
import { bloodGroups } from "../../constants/public/bloods.constants"
import { hasErrors, validateProfile } from "../../services/helper/patientHelper/patientDashboard.helper"
import { getPatientPhotoError, toPatientProfileRequest } from "../../services/helper/patientHelper/patientProfile.helper" // CHANGED
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import {
  closePatientProfileForm,
  createPatientProfileThunk,
  deletePatientPhotoThunk,
  deletePatientProfileThunk,
  openPatientProfileForm,
  setPatientProfileError,
  setPatientProfileErrors,
  setPatientProfileField,
  updatePatientProfileThunk,
  uploadPatientPhotoThunk,
} from "../../store/slice/patient.slice" // CHANGED
import type { PatientOutletContext } from "../../types/interface/patientInterface/PatientDashboard.interface"
import type { PatientProfileValues } from "../../types/type/patientType/PatientDashboard.type"
import { confirmAction } from "../../services/helper/confirm.helper" // CHANGED: themed confirm

const PatientProfile = () => {
  const { patient } = useOutletContext<PatientOutletContext>() // CHANGED: only for the patient id
  const dispatch = useAppDispatch() // CHANGED

  // CHANGED: everything comes from Redux (no useState)
  const {
    profile,
    isProfileLoading,
    isProfileSaving,
    isPhotoLoading,
    profileError,
    profileMessage,
    isProfileEditing,
    profileForm,
    profileErrors,
  } = useAppSelector((state) => state.patient)

  const change = (name: keyof PatientProfileValues, value: string) => {
    dispatch(setPatientProfileField({ name, value })) // CHANGED
  }

  // CHANGED: add the first time, edit after that
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validateProfile(profileForm)
    if (hasErrors(found)) {
      dispatch(setPatientProfileErrors(found))
      return
    }
    const body = toPatientProfileRequest(profileForm)
    if (profile?.isAdded) {
      dispatch(updatePatientProfileThunk(body))
    } else {
      dispatch(createPatientProfileThunk(body))
    }
  }

  // CHANGED: photo picked -> check -> upload
  const pickPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = "" // so the same file can be picked again
    if (!file) return
    const error = getPatientPhotoError(file)
    if (error) {
      dispatch(setPatientProfileError(error))
      return
    }
    dispatch(uploadPatientPhotoThunk(file))
  }

  const removePhoto = async () => { // CHANGED: async, waits for the answer
    if (!(await confirmAction("Remove your profile photo?"))) return // CHANGED: themed dialog
    dispatch(deletePatientPhotoThunk())
  }

  const removeProfile = async () => { // CHANGED: async, waits for the answer
    if (!(await confirmAction("Delete your profile? Your photo will be removed too."))) return // CHANGED: themed dialog
    dispatch(deletePatientProfileThunk())
  }

  const details = profile
    ? [
        { label: "Email", value: profile.email },
        { label: "Phone", value: profile.phone },
        { label: "Age", value: `${profile.age} years` },
        { label: "Gender", value: profile.gender },
        { label: "Blood group", value: profile.bloodGroup },
        { label: "Address", value: profile.address },
        { label: "Emergency contact", value: `${profile.emergencyName} · ${profile.emergencyPhone}` },
      ]
    : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-patient-navy md:text-3xl">Profile</h1>
          <p className="text-sm text-patient-muted">Your personal and emergency details.</p>
        </div>
        {/* CHANGED: Edit only when a profile is saved */}
        {profile?.isAdded && !isProfileEditing && (
          <div className="flex gap-3">
            <button type="button" onClick={() => dispatch(openPatientProfileForm())} className={patientPrimaryButtonClass}>
              <Pencil size={16} /> Edit profile
            </button>
            <button type="button" onClick={removeProfile} disabled={isProfileSaving} className={patientDangerButtonClass}>
              <Trash2 size={16} /> Delete
            </button>
          </div>
        )}
      </div>

      {profileMessage && (
        <p className="rounded-md bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
          {profileMessage}
        </p>
      )}

      {/* CHANGED: API / photo errors */}
      {profileError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {profileError}
        </p>
      )}

      {/* CHANGED: waiting for the API */}
      {isProfileLoading && !profile && <p className="text-sm text-patient-muted">Loading profile...</p>}

      {/* CHANGED: not added yet */}
      {profile && !profile.isAdded && !isProfileEditing && (
        <section className={`${patientCardClass} flex flex-col items-start gap-3`}>
          <p className="text-lg font-bold text-patient-navy">No profile yet</p>
          <p className="text-sm text-patient-muted">Add your details so doctors and hospitals can help you faster.</p>
          <button type="button" onClick={() => dispatch(openPatientProfileForm())} className={patientPrimaryButtonClass}>
            <Plus size={16} /> Add profile
          </button>
        </section>
      )}

      {/* View card */}
      {profile?.isAdded && !isProfileEditing && (
        <section className={`${patientCardClass} flex flex-col gap-5`}>
          <div className="flex flex-wrap items-center gap-4">
            {/* CHANGED: photo from Cloudinary, else initials */}
            {profile.photo ? (
              <img src={profile.photo} alt={profile.name} className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <PatientAvatar name={profile.name} className="h-16 w-16 text-lg" />
            )}
            <div className="flex-1">
              <p className="text-xl font-bold text-patient-navy">{profile.name}</p>
              <p className="text-sm text-patient-muted">Patient ID: {patient.id}</p>
            </div>

            {/* CHANGED: change / remove photo */}
            <div className="flex gap-2">
              <label className={`${patientOutlineButtonClass} cursor-pointer`}>
                <ImagePlus size={16} /> {isPhotoLoading ? "Uploading..." : profile.photo ? "Change photo" : "Add photo"}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pickPhoto} disabled={isPhotoLoading} className="hidden" />
              </label>
              {profile.photo && (
                <button type="button" onClick={removePhoto} disabled={isPhotoLoading} className={patientOutlineButtonClass}>
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            {details.map((detail) => (
              <div key={detail.label} className="rounded-lg bg-patient-bg px-3 py-2">
                <dt className="text-xs text-patient-muted">{detail.label}</dt>
                <dd className="text-sm font-semibold text-patient-navy">{detail.value || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Form (add and edit) */}
      {isProfileEditing && (
        <form onSubmit={submit} className={`${patientCardClass} flex flex-col gap-4`} noValidate>
          <div className="grid gap-4 md:grid-cols-2">
            {/* CHANGED: name / email / phone come from the account -> read-only */}
            <PatientFormField label="Full name" error={profileErrors.name}>
              <input value={profileForm.name} disabled className={`${patientFieldClass} bg-gray-100`} />
            </PatientFormField>
            <PatientFormField label="Email" error={profileErrors.email}>
              <input type="email" value={profileForm.email} disabled className={`${patientFieldClass} bg-gray-100`} />
            </PatientFormField>
            <PatientFormField label="Phone" error={profileErrors.phone}>
              <input type="tel" value={profileForm.phone} disabled className={`${patientFieldClass} bg-gray-100`} />
            </PatientFormField>

            <PatientFormField label="Age" required error={profileErrors.age}>
              <input type="number" min={1} max={120} value={profileForm.age} onChange={(e) => change("age", e.target.value)} className={patientFieldClass} />
            </PatientFormField>
            <PatientFormField label="Gender" required error={profileErrors.gender}>
              <select value={profileForm.gender} onChange={(e) => change("gender", e.target.value)} className={patientFieldClass}>
                <option value="">Choose</option>
                {patientGenderOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </PatientFormField>
            <PatientFormField label="Blood group" required error={profileErrors.bloodGroup}>
              <select value={profileForm.bloodGroup} onChange={(e) => change("bloodGroup", e.target.value)} className={patientFieldClass}>
                <option value="">Choose</option>
                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </PatientFormField>
            <PatientFormField label="Address" required error={profileErrors.address} className="md:col-span-2">
              <textarea rows={2} value={profileForm.address} onChange={(e) => change("address", e.target.value)} className={patientFieldClass} />
            </PatientFormField>
            <PatientFormField label="Emergency contact name" required error={profileErrors.emergencyName}>
              <input value={profileForm.emergencyName} onChange={(e) => change("emergencyName", e.target.value)} className={patientFieldClass} />
            </PatientFormField>
            <PatientFormField label="Emergency contact phone (10 digits)" required error={profileErrors.emergencyPhone}>
              <input
                type="tel"
                maxLength={10}
                value={profileForm.emergencyPhone}
                onChange={(e) => change("emergencyPhone", e.target.value)}
                className={patientFieldClass}
              />
            </PatientFormField>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => dispatch(closePatientProfileForm())} className={patientOutlineButtonClass}>
              Cancel
            </button>
            <button type="submit" disabled={isProfileSaving} className={patientPrimaryButtonClass}>
              {isProfileSaving ? "Saving..." : profile?.isAdded ? "Save profile" : "Add profile"}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default PatientProfile
