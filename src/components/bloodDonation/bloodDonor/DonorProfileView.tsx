import { Camera, Pencil, Trash2 } from "lucide-react"
import type { ChangeEvent } from "react"
import DonorAvatar from "./DonorAvatar"
import type { DonorProfileViewProps } from "../../../types/interface/blood/donorInterface/DonorProfile.interface"
import { donorProfileFields } from "../../../constants/blood/donorConstants/donorProfile.constants"
import { donorCardClass, donorPrimaryButtonClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"


const DonorProfileView = ({ profile, isLoading, onEdit, onPickPhoto, onDeletePhoto }: DonorProfileViewProps) => {
  // CHANGED: name is in the header; blood group is not in donorProfileFields any more
  const listFields = donorProfileFields.filter((field) => field.name !== "fullName")
  const handlePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) onPickPhoto(file)
    event.target.value = ""
  }

  return (
    <section className={`${donorCardClass} flex flex-col gap-6`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DonorAvatar name={profile.fullName} photo={profile.photoUrl} className="h-16 w-16 text-lg" />
          <div>
            <h2 className="text-xl font-bold text-blood-navy">{profile.fullName}</h2>
            <p className="text-sm text-blood-muted">
              Blood group <span className="font-bold text-blood-primary-dark">{profile.bloodGroup || "—"}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={`${donorPrimaryButtonClass} flex cursor-pointer items-center gap-2 ${isLoading ? "pointer-events-none opacity-60" : ""}`}>
                <Camera size={16} /> {profile.photoUrl ? "Change photo" : "Upload photo"}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} className="sr-only" />
              </label>
              {profile.photoUrl && (
                <button type="button" onClick={onDeletePhoto} disabled={isLoading} className="rounded-md border border-blood-border px-3 py-2 text-sm font-semibold text-blood-navy disabled:opacity-60">
                  <Trash2 size={16} /> Remove photo
                </button>
              )}
            </div>
          </div>
        </div>
        <button type="button" onClick={onEdit} className={`${donorPrimaryButtonClass} flex items-center gap-2`}>
          <Pencil size={16} /> Edit profile
        </button>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        {listFields.map((field) => (
          <div key={field.name}>
            <dt className="text-xs font-medium uppercase tracking-wide text-blood-muted">{field.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-blood-navy">
              {profile[field.name] || "—"}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-blood-muted">{profile.available ? `Available in ${profile.city}` : "Not currently available"}</p>
    </section>
  )
}

export default DonorProfileView
