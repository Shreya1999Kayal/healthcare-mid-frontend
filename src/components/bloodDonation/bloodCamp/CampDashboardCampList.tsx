import { Link } from "react-router-dom"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { bloodBankPath, formatIsoDate } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import type { CampDashboardCampListProps } from "../../../types/interface/blood/campInterface/CampDashboard.interface"

// CHANGED: new file - today's / upcoming camps on the camp Dashboard
const CampDashboardCampList = ({ title, camps, emptyText, bankId }: CampDashboardCampListProps) => {
  return (
    <section className={bloodBankCardClass}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-blood-navy">{title}</h2>
        <Link to={bloodBankPath("camps", bankId)} className="text-sm font-semibold text-blood-primary-dark no-underline">
          View all
        </Link>
      </div>
      {camps.length === 0 ? (
        <p className="text-sm text-blood-muted">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {camps.map((camp) => (
            <li key={camp.id} className="flex items-start justify-between gap-3 border-b border-blood-border pb-3 last:border-0">
              <div>
                <p className="text-sm font-semibold text-blood-navy">{camp.title}</p>
                <p className="text-xs text-blood-muted">
                  {camp.venue}, {camp.city} · Target {camp.targetUnits} units
                </p>
              </div>
              <p className="shrink-0 text-right text-xs text-blood-muted">
                {formatIsoDate(camp.date)}
                <br />
                {camp.startTime} - {camp.endTime}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default CampDashboardCampList
