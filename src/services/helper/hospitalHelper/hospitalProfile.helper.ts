import type { HospitalProfileDetails, HospitalProfileFormValues, HospitalProfilePayload } from "../../../types/type/hospitalType/HospitalProfile.type" // CHANGED

// One item per line -> array
export const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)

// CHANGED: buildHospitalProfile removed - profile comes from GET /hospital/profile

export const toHospitalProfileForm = (profile: HospitalProfileDetails): HospitalProfileFormValues => ({
  tagline: profile.tagline,
  hospitalType: profile.hospitalType,
  ownership: profile.ownership,
  establishedYear: String(profile.establishedYear),
  totalBeds: String(profile.totalBeds),
  email: profile.email,
  phone: profile.phone,
  emergencyPhone: profile.emergencyPhone,
  website: profile.website,
  address: profile.address,
  city: profile.city,
  pincode: profile.pincode,
  about: profile.about,
  openingHours: profile.openingHours,
  specialities: profile.specialities.join("\n"),
  facilities: profile.facilities.join("\n"),
  insurance: profile.insurance.join("\n"),
  accreditations: profile.accreditations.join("\n"),
})

// CHANGED: replaces fromHospitalProfileForm - form text -> PUT body for the API
export const toHospitalProfilePayload = (form: HospitalProfileFormValues, emergency24x7: boolean): HospitalProfilePayload => ({
  tagline: form.tagline.trim(),
  hospitalType: form.hospitalType,
  ownership: form.ownership,
  establishedYear: Number(form.establishedYear) || 0,
  totalBeds: Number(form.totalBeds) || 0,
  email: form.email.trim(),
  phone: form.phone.trim(),
  emergencyPhone: form.emergencyPhone.trim(),
  website: form.website.trim(),
  address: form.address.trim(),
  city: form.city.trim(),
  pincode: form.pincode.trim(),
  about: form.about.trim(),
  openingHours: form.openingHours.trim(),
  emergency24x7,
  specialities: splitLines(form.specialities),
  facilities: splitLines(form.facilities),
  insurance: splitLines(form.insurance),
  accreditations: splitLines(form.accreditations),
})

// CHANGED: picked files -> FormData, key "photos" (same key as hospitalPhotosUpload)
export const toHospitalPhotosFormData = (files: File[]) => {
  const formData = new FormData()
  files.forEach((file) => formData.append("photos", file))
  return formData
}
