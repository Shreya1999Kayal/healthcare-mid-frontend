import { useEffect, useState } from "react" // NEW: for the countdown
import { OTP_RESEND_SECONDS } from "../../constants/authConstants/auth.constants" // NEW
import { Box, Button, CircularProgress, Typography } from "@mui/material"
import { yupResolver } from "@hookform/resolvers/yup"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import DynamicInput from "../common/DynamicInput"
import { verifyEmailSchema } from "../../services/validation/verifyEmail.validation"
import { VerifyEmailInputData } from "../../services/json/verifyEmail.input"
import { resendOtpUseThunk, verifyEmailUseThuk } from "../../store/slice/auth.slice"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import type { VerifyEmailFormValues, VerifyEmailPayload } from "../../types/interface/verifyEmail.interface"

const VerifyEmailForm = () => {
  const dispatch = useAppDispatch()
  const { isLoading, isError, verifyEmail } = useAppSelector((state) => state.auth)

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyEmailFormValues>({
    resolver: yupResolver(verifyEmailSchema),
  })

  // NEW: OTP was just sent when this form opens, so start at 60
  const [secondsLeft, setSecondsLeft] = useState(OTP_RESEND_SECONDS)

  // NEW: every 1 second take 1 off, stop at 0
  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(timer) // stop the old timer if the form closes
  }, [secondsLeft])

  const onSubmit = async (data: VerifyEmailFormValues) => {
    const payload: VerifyEmailPayload = {
      email: verifyEmail,
      otp: data.otp,
    }

    const response = await dispatch(verifyEmailUseThuk(payload))
    console.log("Response in verifyEmailForm.tsx - ", response)

    if (verifyEmailUseThuk.fulfilled.match(response)) {
      toast.success("Email is verified successfully, please Login")
      reset() // the slice switches the dialog to Login
    }
  }

  const resendOtp = async () => {
    const response = await dispatch(resendOtpUseThunk(verifyEmail))
    console.log("Response in resend otp in verifyEmailForm.tsx - ", response)

    if (resendOtpUseThunk.fulfilled.match(response)) {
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
        We have sent a 6 digit code to <b>{verifyEmail}</b>. Enter it below to verify your account.
      </Typography>
      {/* CHANGED: user knows the OTP time limit (backend OTP_EXPIRY_SECONDS = 2 min) */}
      <Typography variant="caption" color="text.secondary">
        The code is valid for 2 minutes. You can resend it after 60 seconds.
      </Typography>

      {VerifyEmailInputData.map((input) => (
        <DynamicInput
          key={input.name}
          label={input.label}
          type={input.type}
          placeholder={input.placeholder}
          error={!!errors[input.name]}
          helperText={errors[input.name]?.message}
          register={register(input.name)}
        />
      ))}

      {isError && (
        <Typography color="error" variant="body2">
          {isError}
        </Typography>
      )}

      {/* CHANGED: can't click until the countdown ends */}
      <Button onClick={resendOtp} disabled={isLoading || secondsLeft > 0}>
        {secondsLeft > 0 ? `Resend OTP in ${secondsLeft}s` : "Resend OTP"}
      </Button>
      <Button variant="contained" type="submit" disabled={isLoading}>
        {isLoading ? <CircularProgress size={24} /> : "Verify Email"}
      </Button>
    </Box>
  )
}

export default VerifyEmailForm