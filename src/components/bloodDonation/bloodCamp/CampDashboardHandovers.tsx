import { Link } from "react-router-dom"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { bloodBankPath, formatIsoDate } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import type { CampDashboardHandoversProps } from "../../../types/interface/blood/campInterface/CampDashboard.interface"
import type { CampCollectionStatus } from "../../../types/type/blood/campType/CampCollection.type"

// CHANGED: new file - last 5 collections / handovers on the camp Dashboard
const statusStyles: Record<CampCollectionStatus, { label: string; className: string }> = {
  saved: { label: "Saved", className: "bg-slate-100 text-slate-700" },
  handedOver: { label: "Handed over", className: "bg-yellow-100 text-yellow-700" },
  accepted: { label: "Accepted", className: "bg-green-100 text-green-700" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-700" },
}

const CampDashboardHandovers = ({ handovers, bankId }: CampDashboardHandoversProps) => {
  return (
    <section className={bloodBankCardClass}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-blood-navy">Recent collections</h2>
        <Link to={bloodBankPath("collections", bankId)} className="text-sm font-semibold text-blood-primary-dark no-underline">
          View all
        </Link>
      </div>
      {handovers.length === 0 ? (
        <p className="text-sm text-blood-muted">No collections yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-blood-border text-left text-blood-muted">
                <th className="py-2 pr-3 font-semibold">Camp</th>
                <th className="py-2 pr-3 font-semibold">Blood bank</th>
                <th className="py-2 pr-3 font-semibold">Units</th>
                <th className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {handovers.map((item) => (
                <tr key={item.id} className="border-b border-blood-border last:border-0">
                  <td className="py-2 pr-3 text-blood-navy">
                    {item.campTitle}
                    {item.campDate && <span className="block text-xs text-blood-muted">{formatIsoDate(item.campDate)}</span>}
                  </td>
                  <td className="py-2 pr-3 text-blood-navy">{item.bankName}</td>
                  <td className="py-2 pr-3 font-semibold text-blood-navy">{item.totalUnits}</td>
                  <td className="py-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[item.status].className}`}>
                      {statusStyles[item.status].label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default CampDashboardHandovers
