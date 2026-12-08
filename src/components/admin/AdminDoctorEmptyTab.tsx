import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import type { AdminDoctorEmptyTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"

// CHANGED: new file. Tabs whose API is not built yet (fill these later)
const AdminDoctorEmptyTab = ({ text }: AdminDoctorEmptyTabProps) => (
  <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>{text}</p>
)

export default AdminDoctorEmptyTab
