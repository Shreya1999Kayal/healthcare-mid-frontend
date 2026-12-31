import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { useAppSelector } from "../../hooks/useRedux"
import type { AdminDoctorSectionProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import AdminDoctorEmptyTab from "./AdminDoctorEmptyTab"

// CHANGED: new file, so every tab doesn't repeat loading / error / empty
const AdminDoctorSection = ({ section, isEmpty, emptyText, children }: AdminDoctorSectionProps) => {
  const { sectionStatus, sectionError } = useAppSelector((state) => state.adminDoctorDetails)
  const status = sectionStatus[section]

  if (status === "loading") return <AdminDoctorEmptyTab text="Loading..." />
  if (status === "error") {
    return <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{sectionError}</p>
  }
  if (isEmpty) return <AdminDoctorEmptyTab text={emptyText} />

  return <>{children}</>
}

export default AdminDoctorSection
