import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { useAppSelector } from "../../hooks/useRedux"

interface RoleProtectProps {
  roles: string[]
  children: ReactNode
}

// NEW: like the sample's AdminProtect, but the allowed roles come as a prop,
// so one component works for doctor, hospital, bloodBank/camp, donor and patient
const RoleProtect = ({ roles, children }: RoleProtectProps) => {
  const { isAuthenticate, role } = useAppSelector((state) => state.auth)
  const isAllowed = isAuthenticate && role !== null && roles.includes(role)

  return isAllowed ? <>{children}</> : <Navigate to="/" replace />
}

export default RoleProtect