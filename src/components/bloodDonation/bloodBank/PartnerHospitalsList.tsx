import { Handshake } from "lucide-react"
import { bloodBankCardClass } from "../../../constants/blood/bloodBankConstants/bloodBankDashboard.constants"
// CHANGED: removed  import { getHospital } ...
import type { PartnerHospitalsListProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankReport.interface"

const PartnerHospitalsList = ({ partners }: PartnerHospitalsListProps) => {
  return (
    <section className={bloodBankCardClass}>
      <h2 className="mb-4 text-lg font-bold text-blood-navy">Partner hospitals</h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {partners.map((partner) => {
          return (
            <li key={partner.hospitalId} className="flex items-center gap-3 rounded-xl bg-blood-bg p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-blood-primary-dark">
                <Handshake size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-blood-navy">{partner.hospitalName}</p> {/* CHANGED */}
                <p className="text-xs text-blood-muted">
                  {partner.location} · Partner since {partner.since} {/* CHANGED */}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default PartnerHospitalsList