// CHANGED: these 3 types were deleted by mistake - 12 errors came from this
export type BloodBankProfileDetails = {
  bankName: string
  bankType: string
  linkedHospital: string
  phone: string
  email: string
  timings: string
  city: string
  address: string
  about: string
}

export type BloodBankProfileFieldName = keyof BloodBankProfileDetails // CHANGED

export type BloodBankProfileErrors = Partial<Record<BloodBankProfileFieldName, string>> // CHANGED

// CHANGED: what the API sends = form fields + photo link (photo is not a form field)
export type BloodBankProfile = BloodBankProfileDetails & {
  photoUrl: string
}

// CHANGED: photo rules, same as the backend
export const BLOOD_BANK_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const BLOOD_BANK_PHOTO_MAX_MB = 4
