import { Building2, Clock, MapPin } from "lucide-react"
import { formatCampDate, getCampDate } from "../../../services/helper/public/blood.helper"
import type { CampCardProps } from "../../../types/interface/public/Blood.interface"

// CHANGED: real camp fields, no useState, Register is a button (was a link to /signup)
const CampCard = ({ camp, onViewDetails, onRegister }: CampCardProps) => {
  const date = getCampDate(camp.date)
  const badge = camp.isUpcoming ? camp.note : `${camp.unitsCollected} unit(s) collected` // CHANGED

  return (
    <article className="flex gap-5 rounded-2xl border border-medical-border bg-white p-5 shadow-sm shadow-medical-navy/5">
      {/* Square profile picture with the date highlighted on top */}
      <div className="relative h-24 w-24 shrink-0">
        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-medical-bg-soft text-2xl font-extrabold text-medical-primary-dark">
          {camp.organiserPhoto ? (
            <img
              loading="lazy" // CHANGED
              src={camp.organiserPhoto}
              alt={camp.organiserName}
              className="h-full w-full object-cover"
            />
          ) : (
            camp.organiserName.charAt(0)
          )}
        </div>
        <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-baseline gap-1 rounded-full bg-linear-to-br from-red-400 to-red-600 px-3 py-1 text-white shadow-md">
          <span className="text-base font-extrabold leading-none">{date.getDate()}</span>
          <span className="text-xs font-semibold uppercase">{date.toLocaleDateString("en-IN", { month: "short" })}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <h3 className="text-lg font-bold text-medical-navy">{camp.title}</h3>
        <p className="flex items-center gap-2 text-sm text-medical-muted">
          <Building2 size={15} /> {camp.organiserName}
        </p>
        <p className="flex items-center gap-2 text-sm text-medical-muted">
          <Clock size={15} /> {formatCampDate(camp.date)}, {camp.startTime} - {camp.endTime}
        </p>
        <p className="flex items-center gap-2 text-sm text-medical-muted">
          <MapPin size={15} /> {camp.venue}, {camp.city}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          {badge && <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">{badge}</span>}
          <button
            type="button"
            onClick={() => onViewDetails(camp.id)}
            className="cursor-pointer rounded-md border border-medical-primary bg-white px-4 py-2 text-xs font-semibold text-medical-primary-dark hover:bg-medical-bg-soft"
          >
            View details
          </button>
          {camp.isUpcoming && onRegister && (
            <button
              type="button"
              onClick={onRegister}
              className="cursor-pointer rounded-md bg-linear-to-br from-medical-primary to-medical-primary-dark px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Register to donate
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default CampCard
