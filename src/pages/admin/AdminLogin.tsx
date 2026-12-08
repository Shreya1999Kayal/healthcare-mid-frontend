import { useReducer } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { Box, Button, CircularProgress, IconButton, InputAdornment, Paper, TextField, Typography } from "@mui/material"
import { Eye, EyeOff, ShieldCheck } from "lucide-react"
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import DynamicInput from "../../components/common/DynamicInput"
import { loginSchema } from "../../services/validation/login.validation"
import { LoginInputData } from "../../services/json/login.input"
import { adminLoginUseThunk } from "../../store/slice/auth.slice"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { ADMIN_BASE_PATH } from "../../constants/adminConstants/adminDashboard.constants"
import type { LoginPayload } from "../../types/interface/login.interface"

// Separate page (not the dialog): the admin has no register, the account comes from the backend seed
const AdminLogin = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isLoading, isError, isAuthenticate, role } = useAppSelector((state) => state.auth)

  // false = hidden, every click flips it (no useState)
  const [showPassword, togglePassword] = useReducer((value: boolean) => !value, false)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginPayload>({
    resolver: yupResolver(loginSchema),
  })

  // Already logged in as admin -> straight to the dashboard
  if (isAuthenticate && role === "admin") {
    return <Navigate to={ADMIN_BASE_PATH} replace />
  }

  const onSubmit = async (data: LoginPayload) => {
    const response = await dispatch(adminLoginUseThunk(data))
    console.log("Response in AdminLogin.tsx - ", response)

    if (adminLoginUseThunk.fulfilled.match(response)) {
      toast.success(response.payload.message || "Admin login successful")
      reset()
      navigate(ADMIN_BASE_PATH, { replace: true })
    } else {
      toast.error(response.payload?.message ?? "Admin login failed")
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "grey.100", p: 2 }}>
      <Paper elevation={3} sx={{ width: "100%", maxWidth: 420, p: 4, borderRadius: 3 }}>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, mb: 3 }}>
          <ShieldCheck size={40} />
          <Typography variant="h5" sx={{fontWeight:700}}>
            Admin Login
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Seva admin panel
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {LoginInputData.map((input) =>
            // password gets the eye button; email uses DynamicInput
            input.name === "password" ? (
              <TextField
                key={input.name}
                type={showPassword ? "text" : "password"}
                label={input.label}
                placeholder={input.placeholder}
                {...register(input.name)}
                error={!!errors[input.name]}
                helperText={errors[input.name]?.message}
                fullWidth
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={togglePassword}
                          edge="end"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            ) : (
              <DynamicInput
                key={input.name}
                label={input.label}
                type={input.type}
                placeholder={input.placeholder}
                error={!!errors[input.name]}
                helperText={errors[input.name]?.message}
                register={register(input.name)}
              />
            ),
          )}

          {isError && (
            <Typography color="error" variant="body2">
              {isError}
            </Typography>
          )}

          <Button variant="contained" type="submit" disabled={isLoading}>
            {isLoading ? <CircularProgress size={24} /> : "Login"}
          </Button>
        </Box>
      </Paper>
    </Box>
  )
}

export default AdminLogin