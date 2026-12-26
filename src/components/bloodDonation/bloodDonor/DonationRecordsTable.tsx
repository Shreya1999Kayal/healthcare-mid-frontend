import { donorCardClass } from "../../../constants/blood/donorConstants/donorDashboard.constants"
import { donationSourceLabels } from "../../../constants/blood/donorConstants/donorRecord.constants"
import { formatDonorDate } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import type { DonationRecordsTableProps } from "../../../types/interface/blood/donorInterface/DonorRecord.interface"

const DonationRecordsTable = ({ records }: DonationRecordsTableProps) => (
  <div className={donorCardClass + " overflow-x-auto p-0"}>
    <table className="w-full min-w-160 text-left text-sm">
      <thead className="bg-blood-bg text-xs uppercase tracking-wide text-blood-muted">
        <tr>
          <th className="px-4 py-3">Donation date</th>
          <th className="px-4 py-3">Place</th>
          <th className="px-4 py-3">Type</th>
          <th className="px-4 py-3">Units</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-blood-border">
        {records.map((record) => (
          <tr key={record.id} className="align-top">
            <td className="px-4 py-3 font-semibold text-blood-navy">{formatDonorDate(record.donatedOn)}</td>
            <td className="px-4 py-3 font-semibold text-blood-navy">{record.place}</td>
            <td className="px-4 py-3 text-blood-muted">{donationSourceLabels[record.source]}</td>
            <td className="px-4 py-3 text-blood-navy">{record.units}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export default DonationRecordsTable
