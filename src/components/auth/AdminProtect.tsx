import { Navigate, Outlet } from "react-router-dom"
import { useAppSelector } from "../../hooks/useRedux"

// CHANGED: anyone who isn't the admin goes to home (no admin login page any more)
const AdminProtect = () => {
  const { isAuthenticate, role } = useAppSelector((state) => state.auth)
  return isAuthenticate && role === "admin" ? <Outlet /> : <Navigate to="/" replace /> // CHANGED
}

export default AdminProtect
