import { useReducer } from "react" // CHANGED: for the show / hide password toggle (no useState)
import { useNavigate } from "react-router-dom"
import { Box, Button, CircularProgress, IconButton, InputAdornment, TextField, Typography } from "@mui/material" // CHANGED: IconButton, InputAdornment, TextField
import { Eye, EyeOff } from "lucide-react" // CHANGED: eye icons
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import DynamicInput from "../common/DynamicInput"
import { loginSchema } from "../../services/validation/login.validation"
import { LoginInputData } from "../../services/json/login.input"
import { getDashboardPath } from "../../services/helper/auth.helper"
import { handleAuthModeChange, loginUseThunk } from "../../store/slice/auth.slice"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import type { LoginPayload } from "../../types/interface/login.interface"
import { MAX_LOGIN_ATTEMPTS } from "../../constants/authConstants/auth.constants"

const LoginForm = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isLoading, isError, loginAttempts, loginLockUntil } = useAppSelector((state) => state.auth)

  // CHANGED: false = hidden, every click flips it
  const [showPassword, togglePassword] = useReducer((value: boolean) => !value, false)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginPayload>({
    resolver: yupResolver(loginSchema),
  })

  const onSubmit = async (data: LoginPayload) => {
    const response = await dispatch(loginUseThunk(data))
    console.log("Response in loginform.tsx - ", response)

    if (loginUseThunk.fulfilled.match(response)) {
      const user = response.payload.user
      toast.success(response.payload.message || "Logged in successfully")
      reset() // the slice closes the dialog
      // each role goes to its own dashboard
      navigate(user ? getDashboardPath(user.role, user.id) : "/")
    } else {
      toast.error(response.payload?.message ?? "Login failed")
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 2, width: "100%", pt: 1 }}>
      {LoginInputData.map((input) =>
        // CHANGED: password gets its own field with the eye button; others still use DynamicInput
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

      <Typography
        onClick={() => dispatch(handleAuthModeChange("ForgotPassword"))}
        sx={{ color: "primary.main", cursor: "pointer", alignSelf: "flex-end", fontSize: 14 }}
      >
        Forgot password?
      </Typography>

      {loginAttempts > 0 && !loginLockUntil && (
        <Typography variant="body2" color="warning.main">
          {MAX_LOGIN_ATTEMPTS - loginAttempts} attempt(s) left
        </Typography>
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
  )
}

export default LoginForm