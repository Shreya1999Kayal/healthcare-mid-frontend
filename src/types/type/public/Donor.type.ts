import type { BloodGroup } from "./Blood.type"

export type Donor = {
  id: string
  name: string // CHANGED: first name only
  bloodGroup: BloodGroup
  city: string
  lastDonated: string | null // yyyy-mm-dd, null = first-time donor
}