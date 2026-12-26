import type { Donor } from "../../type/public/Donor.type";


export interface DonorCardProps {
  donor: Donor
  buttonLabel: string // CHANGED
  onContact?: () => void // CHANGED: not passed = button hidden
}