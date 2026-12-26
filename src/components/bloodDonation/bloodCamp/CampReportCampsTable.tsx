import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { campCollectionStatusStyles } from "../../../constants/blood/campConstants/campCollection.constants"
import type { CampReportCampsTableProps } from "../../../types/interface/blood/campInterface/CampReport.interface"

// CHANGED: new - one row per held camp (target vs collected, donors, handover status)
const CampReportCampsTable = ({ rows }: CampReportCampsTableProps) => {
  return (
    <section className={`${bloodBankCardClass} overflow-x-auto`}>
      <h2 className="mb-4 text-lg font-bold text-blood-navy">Camp-wise report</h2>
      <table className="w-full min-w-140 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-blood-muted">
          <tr>
            <th className="py-2">Camp</th>
            <th className="py-2">Date</th>
            <th className="py-2">Donors</th>
            <th className="py-2">Collected / Target</th>
            <th className="py-2">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-blood-border">
          {rows.map((row) => {
            const style = campCollectionStatusStyles[row.status]
            const percent = row.targetUnits > 0 ? Math.min((row.unitsCollected / row.targetUnits) * 100, 100) : 0
            return (
              <tr key={row.collectionId}>
                <td className="py-3">
                  <p className="font-semibold text-blood-navy">{row.campTitle}</p>
                  <p className="text-xs text-blood-muted">{row.venue}</p>
                </td>
                <td className="py-3 text-blood-navy">{row.campDate}</td>
                <td className="py-3 text-blood-navy">{row.donors}</td>
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-28 overflow-hidden rounded-full bg-blood-bg-soft">
                      <span className="block h-full rounded-full bg-blood-primary" style={{ width: `${percent}%` }} />
                    </span>
                    <span className="font-semibold text-blood-navy">
                      {row.unitsCollected} / {row.targetUnits}
                    </span>
                  </div>
                </td>
                <td className="py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${style.className}`}>{style.label}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}

export default CampReportCampsTable
