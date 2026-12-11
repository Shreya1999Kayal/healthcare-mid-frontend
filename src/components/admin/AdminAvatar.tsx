import { getAdminInitials } from "../../services/helper/adminHelper/adminDashboard.helper"
import type { AdminAvatarProps } from "../../types/interface/adminInterface/AdminDashboard.interface"

const AdminAvatar = ({ name, photo, className = "h-9 w-9" }: AdminAvatarProps) => { // CHANGED: + photo
  // CHANGED: photo set -> show it, otherwise the initials as before
  if (photo) {
    return <img src={photo} alt={name} className={`shrink-0 rounded-full object-cover ${className}`} />
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-admin-primary/20 text-sm font-bold text-admin-text ${className}`} // CHANGED: initials were hard to read
    >
      {getAdminInitials(name)}
    </span>
  )
}

export default AdminAvatar
