import * as yup from "yup"

export const resetPasswordSchema = yup.object({
  otp: yup.string().matches(/^[0-9]{6}$/, "Code must be 6 digits").required("Verification code is required"),
  // CHANGED: same rules as signup and backend passwordRule
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(32, "Password cannot exceed 32 characters") // CHANGED
    .matches(/[0-9]/, "Password must contain at least one digit") // CHANGED
    .matches(/[A-Z]/, "Password must contain at least one capital letter") // CHANGED
    .matches(/[a-z]/, "Password must contain at least one small letter") // CHANGED
    .matches(/[^A-Za-z0-9\s]/, "Password must contain at least one special character") // CHANGED
    .matches(/^\S*$/, "Password cannot contain spaces") // CHANGED
    .required("New password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
})


