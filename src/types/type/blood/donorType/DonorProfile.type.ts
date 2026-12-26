export type DonorProfileDetails = {
  fullName: string
  bloodGroup: string
  phone: string
  city: string
  bio: string
  available: boolean
}

export type DonorProfile = DonorProfileDetails & { photoUrl: string }

export type DonorProfileFieldName = "fullName" | "phone" | "city" | "bio" // CHANGED: bloodGroup removed

export type DonorProfileErrors = Partial<Record<DonorProfileFieldName, string>>
