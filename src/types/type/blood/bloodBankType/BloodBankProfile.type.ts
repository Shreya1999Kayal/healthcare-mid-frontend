

// CHANGED: what the API sends = form fields + photo link (photo is not a form field)
export type BloodBankProfile = BloodBankProfileDetails & {
  photoUrl: string
}

// CHANGED: photo rules, same as the backend
export const BLOOD_BANK_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const BLOOD_BANK_PHOTO_MAX_MB = 4
