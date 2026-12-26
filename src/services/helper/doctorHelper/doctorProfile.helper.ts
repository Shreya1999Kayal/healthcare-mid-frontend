import { splitList } from "./doctorConsultations.helper"
import {
  consultationTypeOptions,
  PROFILE_PHOTO_MAX_SIZE,
  PROFILE_PHOTO_TYPES,
} from "../../../constants/doctorConstants/doctorProfile.constants"
import type { ApiResponse } from "../../../types/interface/auth.interface"
import type {
  ApiDoctorProfile,
  ConsultationType,
  DoctorProfileDetails,
  ProfileFormValues,
  ProfileUpdateRequest,
} from "../../../types/type/doctorType/DoctorProfile.type"

// One item per line -> array
export const splitLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)

export const getConsultationTypeLabel = (type: ConsultationType) =>
  consultationTypeOptions.find((option) => option.value === type)?.label ?? type

export const toProfileForm = (profile: DoctorProfileDetails): ProfileFormValues => ({
  name: profile.name,
  speciality: profile.speciality,
  subSpeciality: profile.subSpeciality,
  experience: String(profile.experience),
  registrationNo: profile.registrationNo,
  email: profile.email,
  phone: profile.phone,
  languages: profile.languages.join(", "),
  bio: profile.bio,
  inPersonFee: String(profile.inPersonFee),
  onlineFee: String(profile.onlineFee),
  consultationType: profile.consultationType,
  qualifications: profile.qualifications.join("\n"),
  expertise: profile.expertise.join("\n"),
  awards: profile.awards.join("\n"),
  certifications: profile.certifications.join("\n"),
})

// CHANGED: backend profile -> React profile (backend "photo" = React "image")
const fromApiProfile = (profile: ApiDoctorProfile): DoctorProfileDetails => ({
  name: profile.name,
  email: profile.email,
  phone: profile.phone,
  image: profile.photo,
  speciality: profile.speciality,
  registrationNo: profile.registrationNo,
  experience: profile.experience,
  qualifications: profile.qualifications,
  subSpeciality: profile.subSpeciality,
  bio: profile.bio,
  languages: profile.languages,
  inPersonFee: profile.inPersonFee,
  onlineFee: profile.onlineFee,
  consultationType: profile.consultationType,
  expertise: profile.expertise,
  awards: profile.awards,
  certifications: profile.certifications,
  rating: profile.rating, // CHANGED: was always 0
  reviewsCount: profile.reviewsCount, // CHANGED: was always 0
})

// CHANGED: every profile API sends back { profile }
export const getProfileFromResponse = (response: ApiResponse) => {
  const data = response.data as { profile: ApiDoctorProfile }
  return fromApiProfile(data.profile)
}

// CHANGED: form text -> PUT body (name, email, phone, speciality, registrationNo,
// experience, qualifications are NOT sent, they come from the Application)
export const toProfileUpdateRequest = (form: ProfileFormValues): ProfileUpdateRequest => ({
  subSpeciality: form.subSpeciality.trim(),
  bio: form.bio.trim(),
  languages: splitList(form.languages),
  inPersonFee: Number(form.inPersonFee) || 0,
  onlineFee: Number(form.onlineFee) || 0,
  consultationType: "in-person", // CHANGED: online booking is not built yet
  expertise: splitLines(form.expertise),
  awards: splitLines(form.awards),
  certifications: splitLines(form.certifications),
})

// CHANGED: picked file -> multipart body (key = backend multer name "photo")
export const toProfilePhotoFormData = (file: File) => {
  const formData = new FormData()
  formData.append("photo", file)
  return formData
}

// CHANGED: same check as backend uploadMiddleware, "" means OK
export const getPhotoError = (file: File) => {
  if (!PROFILE_PHOTO_TYPES.includes(file.type)) return "Only JPG, PNG or WEBP images are allowed."
  if (file.size > PROFILE_PHOTO_MAX_SIZE) return "Photo must be 4 MB or smaller." // CHANGED
  return ""
}
