import { getBloodBankInitials } from "../../../services/helper/blood/bloodBankHelper/bloodBankDashboard.helper"
import type { BloodBankAvatarProps } from "../../../types/interface/blood/bloodBankInterface/BloodBankDashboard.interface"

// CHANGED: photo when there is one, initials otherwise
const BloodBankAvatar = ({ name, photoUrl, className = "h-9 w-9" }: BloodBankAvatarProps) => {
  if (photoUrl) {
    return <img src={photoUrl} alt={name} className={`shrink-0 rounded-full object-cover ${className}`} />
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-blood-bg-soft text-sm font-bold text-blood-primary-dark ${className}`}
    >
      {getBloodBankInitials(name)}
    </span>
  )
}

export default BloodBankAvatar
