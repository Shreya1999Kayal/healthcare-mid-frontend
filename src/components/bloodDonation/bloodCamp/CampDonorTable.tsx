import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { formatIsoDate } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import { campDonorStatusStyles, campSourceLabels } from "../../../constants/blood/campConstants/campDonor.constants"
import { canChangeCampDonorUnits, canMarkCampDonor, canRemoveCampDonor } from "../../../services/helper/blood/campHelper/campDonor.helper"
import type { CampDonorTableProps } from "../../../types/interface/blood/campInterface/CampDonor.interface"

// CHANGED: rows are CampRegistration rows (type, source, status); "Add donation" -> "Mark status"
const CampDonorTable = ({ rows, showCamp, onMark, onRemove, onChangeUnits }: CampDonorTableProps) => {
  return (
    <div className={`${bloodBankCardClass} overflow-x-auto p-0`}>
      <table className="w-full min-w-190 text-left text-sm">
        <thead className="bg-blood-bg text-xs uppercase tracking-wide text-blood-muted">
          <tr>
            <th className="px-4 py-3">Donor</th>
            {showCamp && <th className="px-4 py-3">Camp</th>}
            <th className="px-4 py-3">Blood group</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Donations</th>
            <th className="px-4 py-3">Last donated</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-blood-border">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-4 py-3">
                <p className="font-semibold text-blood-navy">{row.name}</p>
                <p className="text-xs text-blood-muted">{row.phone}{row.city ? ` · ${row.city}` : ""}</p>
              </td>
              {showCamp && (
                <td className="px-4 py-3 text-blood-navy">
                  <p>{row.campTitle}</p>
                  <p className="text-xs text-blood-muted">{formatIsoDate(row.campDate)}</p>
                </td>
              )}
              <td className="px-4 py-3 font-bold text-blood-primary-dark">{row.bloodGroup || "—"}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${row.donorType === "seva" ? "bg-blood-bg text-blood-primary-dark" : "bg-gray-100 text-gray-600"}`}>
                  {row.donorType === "seva" ? "Seva" : "Outsider"}
                </span>
                <p className="mt-1 text-xs text-blood-muted">{campSourceLabels[row.source]}</p>
              </td>
              <td className="px-4 py-3 text-blood-navy">{row.totalDonations === null ? "—" : row.totalDonations}</td>
              <td className="px-4 py-3 text-blood-navy">
                {row.donorType === "outsider" ? "—" : row.lastDonationDate ? formatIsoDate(row.lastDonationDate) : "First-time donor"}
              </td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${campDonorStatusStyles[row.status]}`}>
                  {row.status}
                </span>
                {row.status === "deferred" && <p className="mt-1 text-xs text-blood-muted">{row.deferReason}</p>}
                {row.status === "donated" && <p className="mt-1 text-xs text-blood-muted">{row.unitsDonated} unit(s)</p>}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  {(row.status === "registered" || row.status === "attended") && (
                    <button
                      type="button"
                      onClick={() => onMark(row)}
                      disabled={!canMarkCampDonor(row)}
                      title={row.collectionLocked ? "Units already handed over" : canMarkCampDonor(row) ? "Mark status" : "Can be marked on or after the camp day"} // CHANGED
                      className="rounded-md bg-blood-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-blood-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {row.collectionLocked ? "Handed over" : "Mark status"} {/* CHANGED */}
                    </button>
                  )}
                  {/* CHANGED: a donor gives 1 or 2 units, so one button is enough */}
                  {canChangeCampDonorUnits(row) && (
                    <button
                      type="button"
                      onClick={() => onChangeUnits(row)}
                      className="rounded-md border border-blood-border px-3 py-1.5 text-xs font-semibold text-blood-navy hover:bg-blood-bg"
                    >
                      Change to {row.unitsDonated === 2 ? 1 : 2} unit(s)
                    </button>
                  )}
                  {canRemoveCampDonor(row) && (
                    <button
                      type="button"
                      onClick={() => onRemove(row)}
                      className="rounded-md border border-blood-border px-3 py-1.5 text-xs font-semibold text-blood-navy hover:bg-blood-bg"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CampDonorTable
