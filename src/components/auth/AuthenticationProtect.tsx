import { Navigate, Outlet } from "react-router-dom"
import { useAppSelector } from "../../hooks/useRedux"

// NEW: same as the sample. Not logged in -> home page (login opens from the navbar)
const AuthenticationProtect = () => {
  const { isAuthenticate } = useAppSelector((state) => state.auth)
  return isAuthenticate ? <Outlet /> : <Navigate to="/" replace />
}

export default AuthenticationProtect