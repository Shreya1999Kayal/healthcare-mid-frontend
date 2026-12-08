// CHANGED: one saved photo (id = Mongo _id, used to delete it)
export type HospitalPhoto = {
  id: string
  url: string
}

export type HospitalProfileDetails = {
  name: string
  tagline: string
  hospitalType: string
  ownership: string
  establishedYear: number
  totalBeds: number
  registrationNo: string
  email: string
  phone: string
  emergencyPhone: string
  website: string
  address: string
  city: string
  pincode: string
  about: string
  openingHours: string
  emergency24x7: boolean
  specialities: string[]
  facilities: string[]
  insurance: string[]
  accreditations: string[]
  photos: HospitalPhoto[] // CHANGED: was string[], now comes from Cloudinary via the API
}

// CHANGED: PUT /hospital/profile body - name, registration no. and photos are not sent
export type HospitalProfilePayload = Omit<HospitalProfileDetails, "name" | "registrationNo" | "photos">

// CHANGED: HospitalProfileExtras removed (it was only for the mock data)

// Everything is text in the form; lists are one item per line
export type HospitalProfileFormValues = {
  tagline: string
  hospitalType: string
  ownership: string
  establishedYear: string
  totalBeds: string
  email: string
  phone: string
  emergencyPhone: string
  website: string
  address: string
  city: string
  pincode: string
  about: string
  openingHours: string
  specialities: string
  facilities: string
  insurance: string
  accreditations: string
}
