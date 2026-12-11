import { Navigate, useParams } from "react-router-dom"
import AdminVerificationPanel from "../../components/admin/AdminVerificationPanel"
import { adminVerificationRoles } from "../../constants/adminConstants/adminDashboard.constants"
import { adminVerificationPages } from "../../constants/adminConstants/adminVerification.constants"
import type { AdminApplicantRole } from "../../types/type/adminType/AdminVerification.type"

// CHANGED: one page for every role -> /adminDashboard/verification/:role
const AdminVerification = () => {
  const { role } = useParams()

  // wrong role in the URL -> doctors
  if (!adminVerificationRoles.includes(role as AdminApplicantRole)) {
    return <Navigate to="../verification/doctor" replace />
  }

  const currentRole = role as AdminApplicantRole
  const page = adminVerificationPages[currentRole]

  // key = role: tab, search and the open modal reset when admin picks another role
  return <AdminVerificationPanel key={currentRole} title={page.title} subtitle={page.subtitle} roles={[currentRole]} />
}

export default AdminVerification
