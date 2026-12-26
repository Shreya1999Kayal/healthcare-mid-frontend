import { CircleCheck, CircleX } from "lucide-react"
import { Toaster } from "sonner"
import { publicAlertTheme, roleAlertThemes } from "../../constants/roleAlert.constants"
import { useAppSelector } from "../../hooks/useRedux"

// Same Sonner toaster, colours come from the logged in role
const RoleToaster = () => {
  const { user } = useAppSelector((state) => state.auth)
  const theme = user ? roleAlertThemes[user.role] : publicAlertTheme

  return (
    <Toaster
      position="top-center"
      toastOptions={{ classNames: { toast: theme.toast } }}
      icons={{
        success: <CircleCheck size={18} className="text-green-600" />,
        error: <CircleX size={18} className="text-red-500" />,
      }}
    />
  )
}

export default RoleToaster
