import type { ReactNode } from "react"
import type { Donor } from "../../type/public/Donor.type" // CHANGED
import type { BankView, BloodBankItem, BloodService, BloodSummary, CampView, PublicCamp, PublicCampDetails, SwitchOption } from "../../type/public/Blood.type"

export interface BloodCardProps {
  service: BloodService
}

export interface SwitchTabsProps<T extends string> {
  options: SwitchOption<T>[]
  value: T
  onChange: (id: T) => void
}

// CHANGED: slice state (no useState in CampsSection)
export interface PublicCampState {
  camps: PublicCamp[]
  view: CampView
  details: PublicCampDetails | null // open modal
  isLoading: boolean
  isError: string | null
}

// CHANGED: publicBlood slice state
export interface PublicBloodState {
  banks: BloodBankItem[]
  bankView: BankView
  donors: Donor[]
  donorGroup: string // "All" or a blood group
  summary: BloodSummary | null
  isBanksLoading: boolean
  isDonorsLoading: boolean
  banksError: string | null
  donorsError: string | null
}

// CHANGED
export interface CampCardProps {
  camp: PublicCamp
  onViewDetails: (id: string) => void
  onRegister?: () => void // not passed = button hidden
}

// CHANGED
export interface CampDetailsModalProps {
  details: PublicCampDetails
  onClose: () => void
}

export interface BloodBankCardProps {
  bank: BloodBankItem
}

export interface BloodSectionProps {
  id: string
  title: string
  text: string
  children: ReactNode
}