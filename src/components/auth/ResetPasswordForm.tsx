import { useEffect, useReducer, useState } from "react" // NEW: for the countdown // CHANGED: useReducer for show / hide password
import { OTP_RESEND_SECONDS } from "../../constants/authConstants/auth.constants" // NEW
import { Box, Button, CircularProgress, IconButton, InputAdornment, TextField, Typography } from "@mui/material" // CHANGED: IconButton, InputAdornment, TextField
import { Eye, EyeOff } from "lucide-react" // CHANGED: eye icons
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import DynamicInput from "../common/DynamicInput"
import { resetPasswordSchema } from "../../services/validation/resetPassword.validation"
import { ResetPasswordInputData } from "../../services/json/resetPassword.input"
import { forgotPasswordUseThuk, resetPasswordUseThuk } from "../../store/slice/auth.slice"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import type { ResetPasswordPayload, ResetPasswordRequest } from "../../types/interface/resetPassword.interface"


const ResetPasswordForm = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, resetEmail } = useAppSelector((state) => state.auth)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordPayload>({
    resolver: yupResolver(resetPasswordSchema),
  })

  // CHANGED: which password fields are visible, e.g. { password: true }; clicking an eye flips only that field
  const [shownPasswords, togglePassword] = useReducer(
    (shown: Record<string, boolean>, fieldName: string) => ({ ...shown, [fieldName]: !shown[fieldName] }),
    {},
  )

  // NEW: OTP was just sent by Forgot Password, so start at 60
  const [secondsLeft, setSecondsLeft] = useState(OTP_RESEND_SECONDS)

  // NEW: every 1 second take 1 off, stop at 0
  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  const onSubmit = async (data: ResetPasswordPayload) => {
    // API needs email, otp, newPassword, confirmPassword
    const payload: ResetPasswordRequest = {
      email: resetEmail,
      otp: data.otp,
      newPassword: data.password,
      confirmPassword: data.confirmPassword,
    }

    const response = await dispatch(resetPasswordUseThuk(payload))
    console.log("Response in resetPasswordForm.tsx - ", response)

    if (resetPasswordUseThuk.fulfilled.match(response)) {
      toast.success("Password reset successfully, please login")
      reset() // the slice switches the dialog to Login
    }
  }

  // resend = call forgot password again with the same email
  const resendOtp = async () => {
    if (!resetEmail) {
      toast.error("Email not found, please enter your email again")
      return
    }

    const response = await dispatch(forgotPasswordUseThuk({ email: resetEmail }))
    console.log("Response in resend otp in resetPasswordForm.tsx - ", response)

    if (forgotPasswordUseThuk.fulfilled.match(response)) {
      toast.success("OTP sent again to your email")
      setSecondsLeft(OTP_RESEND_SECONDS) // CHANGED: start the countdown again
    } else {
      const payload = response.payload as { message?: string; retryAfter?: number }
      toast.error(payload?.message ?? "Could not send OTP")
      if (payload?.retryAfter) setSecondsLeft(payload.retryAfter) // CHANGED: backend says how long to wait
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 2, width: "100%", pt: 1 }}>
      <Typography variant="body2" color="text.secondary">
        Enter the 6 digit code sent to <b>{resetEmail}</b> and choose a new password.
      </Typography>
      {/* CHANGED: user knows the OTP time limit (backend OTP_EXPIRY_SECONDS = 2 min) */}
      <Typography variant="caption" color="text.secondary">
        The code is valid for 2 minutes. You can resend it after 60 seconds.
      </Typography>

      {ResetPasswordInputData.map((input) =>
        // CHANGED: password fields get the eye button; the code field still uses DynamicInput
        input.type === "password" ? (
          <TextField
            key={input.name}
            type={shownPasswords[input.name] ? "text" : "password"}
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
                      onClick={() => togglePassword(input.name)}
                      edge="end"
                      aria-label={shownPasswords[input.name] ? "Hide password" : "Show password"}
                    >
                      {shownPasswords[input.name] ? <EyeOff size={20} /> : <Eye size={20} />}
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

      {/* CHANGED: can't click until the countdown ends */}
      <Button onClick={resendOtp} disabled={isLoading || secondsLeft > 0}>
        {secondsLeft > 0 ? `Resend OTP in ${secondsLeft}s` : "Resend OTP"}
      </Button>

      {isError && (
        <Typography color="error" variant="body2">
          {isError}
        </Typography>
      )}

      <Button variant="contained" type="submit" disabled={isLoading}>
        {isLoading ? <CircularProgress size={24} /> : "Reset Password"}
      </Button>
    </Box>
  )
}

export default ResetPasswordForm