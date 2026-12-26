import { getDonorInitials } from "../../../services/helper/blood/donorHelper/donorDashboard.helper"
import type { DonorAvatarProps } from "../../../types/interface/blood/donorInterface/DonorDashboard.interface"


const DonorAvatar = ({ name, photo, className = "h-9 w-9" }: DonorAvatarProps) => {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-blood-bg-soft text-sm font-bold text-blood-primary-dark ${className}`}>
      {photo ? <img src={photo} alt="" className="h-full w-full rounded-full object-cover" /> : getDonorInitials(name)}
    </span>
  )
}

export default DonorAvatar
