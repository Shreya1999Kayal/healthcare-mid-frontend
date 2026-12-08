import { Navigate, Outlet } from "react-router-dom"
import { useAppSelector } from "../../hooks/useRedux"
import { ADMIN_LOGIN_PATH } from "../../constants/authConstants/auth.constants"

// Only the logged in admin can open /adminDashboard; anyone else goes to the admin login page
const AdminProtect = () => {
  const { isAuthenticate, role } = useAppSelector((state) => state.auth)
  return isAuthenticate && role === "admin" ? <Outlet /> : <Navigate to={ADMIN_LOGIN_PATH} replace />
}

export default AdminProtect