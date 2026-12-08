// CHANGED: whole file replaced - doctors come from the API (admin-verified only), no form / mock types
export type HospitalDoctor = {
  id: string // Doctor _id (add / remove use this)
  userId: string
  name: string
  email: string
  phone: string
  doctorCode: string
  specialisation: string
  qualification: string
  experience: number
  photo: string
  inPersonFee: number
  onlineFee: number
  addedOn: string | null // null in the "Add doctor" list
}
