import type { ChangeEvent } from "react"
import { Camera, Pencil, Trash2 } from "lucide-react"
import BloodBankAvatar from "./BloodBankAvatar"

import type { BloodBankProfileViewProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankProfile.interface"
import { bloodBankProfileFields } from "../../../constants/blood/bloodBankConstants/bloodBankProfile.constants"
import { bloodBankCardClass, outlineButtonClass, primaryButtonClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"

const BloodBankProfileView = ({ profile, isLoading, onEdit, onPickPhoto, onDeletePhoto }: BloodBankProfileViewProps) => {
  // Name and type are in the header, so the list skips them
  const listFields = bloodBankProfileFields.filter((field) => field.name !== "bankName" && field.name !== "bankType")

  // CHANGED: hidden file input -> parent checks and uploads
  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    if (picked) onPickPhoto(picked)
    e.target.value = "" // lets the same photo be picked again
  }

  return (
    <section className={`${bloodBankCardClass} flex flex-col gap-6`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BloodBankAvatar name={profile.bankName} photoUrl={profile.photoUrl} className="h-16 w-16 text-lg" /> {/* CHANGED */}
          <div>
            <h2 className="text-xl font-bold text-blood-navy">{profile.bankName}</h2>
            <p className="text-sm text-blood-muted">{profile.bankType || "Type not set"}</p>

            {/* CHANGED: photo buttons */}
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={`${outlineButtonClass} flex cursor-pointer items-center gap-2 ${isLoading ? "pointer-events-none opacity-60" : ""}`}>
                <Camera size={16} /> {profile.photoUrl ? "Change photo" : "Upload photo"}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} className="sr-only" />
              </label>
              {profile.photoUrl && (
                <button type="button" onClick={onDeletePhoto} disabled={isLoading} className={`${outlineButtonClass} flex items-center gap-2`}>
                  <Trash2 size={16} /> Remove photo
                </button>
              )}
            </div>
          </div>
        </div>
        <button type="button" onClick={onEdit} className={`${primaryButtonClass} flex items-center gap-2`}>
          <Pencil size={16} /> Edit profile
        </button>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {listFields.map((field) => (
          <div key={field.name} className={field.fullWidth ? "sm:col-span-2 xl:col-span-3" : ""}>
            <dt className="text-xs font-medium uppercase tracking-wide text-blood-muted">{field.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-blood-navy">{profile[field.name] || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default BloodBankProfileView
