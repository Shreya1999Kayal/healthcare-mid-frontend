import { Link } from "react-router-dom"
import BloodBankBadge from "./BloodBankBadge"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
import { requestSourceStyles, urgencyStyles } from "../../../constants/blood/bloodBankConstants/bloodBankRequest.constants" // CHANGED
import { bloodBankPath } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import { buildLatestRequests, unitsLabel } from "../../../services/helper/blood/bloodBankHelper/bloodBankRequest.helper" // CHANGED
import type { LatestRequestsProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankRequest.interface"

// CHANGED: hospital + patient requests waiting for an answer (newest 3)
const LatestRequests = ({ requests, patientRequests, bankId }: LatestRequestsProps) => {
  const waiting = buildLatestRequests(requests, patientRequests) // CHANGED

  return (
    <section className={bloodBankCardClass}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-blood-navy">New requests</h2>
        <Link to={bloodBankPath("requests", bankId)} className="text-sm font-semibold text-blood-primary-dark no-underline">
          Open requests
        </Link>
      </div>

      {waiting.length === 0 ? (
        <p className="text-sm text-blood-muted">No new requests.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {waiting.map((request) => (
            // CHANGED: source in the key, so a hospital and patient id can never clash
            <li key={`${request.source}-${request.id}`} className="flex items-center justify-between gap-3 rounded-xl bg-blood-bg p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-blood-navy">{request.name}</p> {/* CHANGED */}
                <p className="text-xs text-blood-muted">
                  {request.group} · {unitsLabel(request.units)}
                </p>
              </div>
              <div className="flex shrink-0 gap-2"> {/* CHANGED: source badge + urgency badge */}
                <BloodBankBadge style={requestSourceStyles[request.source]} />
                <BloodBankBadge style={urgencyStyles[request.urgency]} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default LatestRequests
