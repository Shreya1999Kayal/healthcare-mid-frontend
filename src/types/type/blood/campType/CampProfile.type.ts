export type CampProfileDetails = {
  bankName: string // camp name
  bankType: string // camp type
  linkedHospital: string
  medicalOfficer: string // organiser name
  officerRegNo: string // organiser registration no
  phone: string
  email: string
  city: string
  address: string
  about: string
  partnerBankId: string // "" = no partner yet
}

// fields shown by BloodBankFieldInput (partner bank has its own select)
export type CampProfileFieldName = Exclude<keyof CampProfileDetails, "partnerBankId">

export type CampProfileErrors = Partial<Record<keyof CampProfileDetails, string>>

export type CampPartnerBank = {
  id: string
  bankName: string
  city: string
  phone: string
}

// what the API sends = form fields + partner details + photo
export type CampProfile = CampProfileDetails & {
  partnerBank: CampPartnerBank | null
  photoUrl: string
}
