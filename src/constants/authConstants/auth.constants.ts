

export const MAX_LOGIN_ATTEMPTS = 3
export const LOGIN_LOCK_TIME = 2 * 60 * 1000
export const OTP_RESEND_SECONDS = 60 // NEW: same as backend OTP_COOLDOWN_SECONDS
export const ADMIN_LOGIN_PATH = "/adminLogin" // CHANGED: separate login page for the admin