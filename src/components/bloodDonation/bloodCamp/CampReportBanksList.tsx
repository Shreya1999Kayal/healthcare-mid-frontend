import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import type { CampReportBanksListProps } from "../../../types/interface/blood/campInterface/CampReport.interface"

// CHANGED: new - accepted units per partner bank
const CampReportBanksList = ({ banks }: CampReportBanksListProps) => {
  return (
    <section className={bloodBankCardClass}>
      <h2 className="mb-4 text-lg font-bold text-blood-navy">Units accepted by banks</h2>
      <ul className="divide-y divide-blood-border">
        {banks.map((bank) => (
          <li key={bank.bankId} className="flex items-center justify-between py-3">
            <div>
              <p className="font-semibold text-blood-navy">{bank.bankName}</p>
              <p className="text-xs text-blood-muted">
                {bank.city} · {bank.handovers} handover{bank.handovers > 1 ? "s" : ""}
              </p>
            </div>
            <p className="text-lg font-extrabold text-blood-primary-dark">{bank.units} units</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CampReportBanksList
