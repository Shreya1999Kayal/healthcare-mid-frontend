import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { Camera, Trash2 } from "lucide-react"
import DoctorAvatar from "./DoctorAvatar"
import DoctorFormField from "./DoctorFormField"
import { doctorCardClass, doctorFieldClass } from "../../constants/doctorConstants/doctorDashboard.constants"
import { consultationTypeOptions, DOCTOR_FEE_MAX } from "../../constants/doctorConstants/doctorProfile.constants"
import { getPhotoError, toProfileForm } from "../../services/helper/doctorHelper/doctorProfile.helper"
import type { ProfileFormProps } from "../../types/interface/doctorInterface/DoctorProfile.interface"
import type { ProfileFormValues } from "../../types/type/doctorType/DoctorProfile.type"

const inputClass = `${doctorFieldClass} w-full`
const readOnlyClass = `${inputClass} cursor-not-allowed bg-doctor-bg text-doctor-muted` // CHANGED

// CHANGED: qualifications removed, it comes from the Application
const listFields: { name: keyof ProfileFormValues; label: string }[] = [
  { name: "expertise", label: "Expertise" },
  { name: "awards", label: "Awards" },
  { name: "certifications", label: "Certifications" },
]

const ProfileForm = ({ profile, isSaving, isPhotoLoading, onSave, onPhotoUpload, onPhotoDelete, onCancel }: ProfileFormProps) => {
  const [form, setForm] = useState<ProfileFormValues>(() => toProfileForm(profile))
  const [error, setError] = useState("") // CHANGED

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  // CHANGED: photo is uploaded straight away with its own API
  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = "" // same file can be picked again
    if (!file) return

    const photoError = getPhotoError(file)
    if (photoError) return setError(photoError)

    setError("")
    onPhotoUpload(file)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // CHANGED: same fee limit as the backend
    const fees = [Number(form.inPersonFee), Number(form.onlineFee)]
    if (fees.some((fee) => fee < 0 || fee > DOCTOR_FEE_MAX)) {
      return setError(`Fees must be between ₹0 and ₹${DOCTOR_FEE_MAX}.`)
    }

    setError("")
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">
          {error}
        </p>
      )}

      {/* CHANGED: photo comes from Redux, upload / delete call the API */}
      <section className={`${doctorCardClass} flex flex-wrap items-center gap-5`}>
        <DoctorAvatar key={profile.image} name={profile.name} image={profile.image} className="h-24 w-24" />
        <label className="flex cursor-pointer items-center gap-2 rounded-md border border-doctor-primary px-4 py-2 text-sm font-semibold text-doctor-primary-dark hover:bg-doctor-bg-soft">
          <Camera size={16} /> {isPhotoLoading ? "Please wait..." : profile.image ? "Change photo" : "Add photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhoto}
            disabled={isPhotoLoading}
            className="sr-only"
          />
        </label>
        {profile.image && (
          <button
            type="button"
            onClick={onPhotoDelete}
            disabled={isPhotoLoading}
            className="flex items-center gap-2 rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
          >
            <Trash2 size={16} /> Remove photo
          </button>
        )}
        <p className="w-full text-xs text-doctor-muted">JPG, PNG or WEBP, up to 5 MB.</p>
      </section>

      {/* CHANGED: verified details are read-only */}
      <section className={`${doctorCardClass} grid gap-4 md:grid-cols-2`}>
        <div className="md:col-span-2">
          <h2 className="text-lg font-bold text-doctor-navy">Verified details</h2>
          <p className="text-sm text-doctor-muted">These come from your approved application and cannot be changed here.</p>
        </div>
        <DoctorFormField label="Full name">
          <input value={form.name} readOnly className={readOnlyClass} />
        </DoctorFormField>
        <DoctorFormField label="Registration number">
          <input value={form.registrationNo} readOnly className={readOnlyClass} />
        </DoctorFormField>
        <DoctorFormField label="Specialisation">
          <input value={form.speciality} readOnly className={readOnlyClass} />
        </DoctorFormField>
        <DoctorFormField label="Experience (years)">
          <input value={form.experience} readOnly className={readOnlyClass} />
        </DoctorFormField>
        <DoctorFormField label="Email">
          <input value={form.email} readOnly className={readOnlyClass} />
        </DoctorFormField>
        <DoctorFormField label="Phone">
          <input value={form.phone} readOnly className={readOnlyClass} />
        </DoctorFormField>
        <DoctorFormField label="Qualifications" className="md:col-span-2">
          <textarea value={form.qualifications} readOnly rows={2} className={readOnlyClass} />
        </DoctorFormField>
      </section>

      {/* CHANGED: only these are sent to PUT /doctor/profile */}
      <section className={`${doctorCardClass} grid gap-4 md:grid-cols-2`}>
        <h2 className="text-lg font-bold text-doctor-navy md:col-span-2">About you</h2>
        <DoctorFormField label="Sub-specialisation">
          <input name="subSpeciality" value={form.subSpeciality} onChange={handleChange} maxLength={100} className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="Languages">
          <input name="languages" value={form.languages} onChange={handleChange} placeholder="Separate with commas" className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="Bio" className="md:col-span-2">
          <textarea name="bio" value={form.bio} onChange={handleChange} rows={4} maxLength={1000} className={inputClass} />
        </DoctorFormField>
      </section>

      <section className={`${doctorCardClass} grid gap-4 md:grid-cols-2`}>
        <h2 className="text-lg font-bold text-doctor-navy md:col-span-2">Consultation and fees</h2>
        <fieldset className="md:col-span-2">
          <legend className="mb-2 text-sm font-medium text-doctor-navy">Consultation type</legend>
          <div className="flex flex-wrap gap-3">
            {consultationTypeOptions.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-sm ${
                  form.consultationType === option.value
                    ? "border-doctor-primary bg-doctor-bg-soft font-semibold text-doctor-primary-dark"
                    : "border-doctor-border text-doctor-navy"
                }`}
              >
                <input
                  type="radio"
                  name="consultationType"
                  value={option.value}
                  checked={form.consultationType === option.value}
                  onChange={handleChange}
                  className="accent-doctor-primary"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
        <DoctorFormField label="In-person fee (₹)">
          <input type="number" min={0} max={DOCTOR_FEE_MAX} name="inPersonFee" value={form.inPersonFee} onChange={handleChange} className={inputClass} />
        </DoctorFormField>
        <DoctorFormField label="Online fee (₹)">
          <input type="number" min={0} max={DOCTOR_FEE_MAX} name="onlineFee" value={form.onlineFee} onChange={handleChange} className={inputClass} />
        </DoctorFormField>
      </section>

      <section className={`${doctorCardClass} grid gap-4 md:grid-cols-2`}>
        <div className="md:col-span-2">
          <h2 className="text-lg font-bold text-doctor-navy">Achievements</h2>
          <p className="text-sm text-doctor-muted">Write one item per line.</p>
        </div>
        {listFields.map((field) => (
          <DoctorFormField key={field.name} label={field.label}>
            <textarea name={field.name} value={form[field.name]} onChange={handleChange} rows={4} className={inputClass} />
          </DoctorFormField>
        ))}
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-md bg-doctor-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-doctor-primary-dark disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save profile"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border border-doctor-border bg-white px-5 py-2.5 text-sm font-semibold text-doctor-navy hover:bg-doctor-bg">
          Cancel
        </button>
      </div>
    </form>
  )
}
export default ProfileForm
