// Roles a user can pick while registering (admin is created by the backend only)
export type UserRole = "patient" | "doctor" | "hospital" | "bloodBank" | "camp" | "donor"

// CHANGED: every role a logged in account can have (register roles + admin)
export type AuthRole = UserRole | "admin"

// Which form the auth dialog shows
export type AuthMode = "Login" | "SignUp" | "VerifyEmail" | "ForgotPassword" | "ResetPassword"
