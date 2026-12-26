import { Building2, Phone } from "lucide-react"
import type { CampPartnerBankCardProps } from "../../../types/interface/blood/campInterface/CampProfile.interface"

// CHANGED: partner blood bank box on the camp Profile view
const CampPartnerBankCard = ({ partnerBank }: CampPartnerBankCardProps) => {
  if (!partnerBank) {
    return (
      <div className="rounded-xl border border-dashed border-blood-border p-4 text-sm text-blood-muted">
        No partner blood bank chosen yet. Click Edit profile to pick a verified Seva blood bank.
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3 rounded-xl border border-blood-border bg-blood-bg p-4">
      <Building2 size={20} className="mt-0.5 text-blood-primary" />
      <div>
        <p className="text-sm font-bold text-blood-navy">{partnerBank.bankName}</p>
        <p className="text-xs text-blood-muted">{partnerBank.city}</p>
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-blood-navy">
          <Phone size={12} /> {partnerBank.phone}
        </p>
      </div>
    </div>
  )
}

export default CampPartnerBankCard
