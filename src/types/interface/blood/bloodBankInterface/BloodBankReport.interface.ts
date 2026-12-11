import type { BloodReportStats, HospitalSupply, PartnerHospital } from "../../../type/blood/bloodBankType/BloodBankReport.type"

export interface TopHospitalsTableProps {
  supplies: HospitalSupply[]
}

export interface PartnerHospitalsListProps {
  partners: PartnerHospital[]
}

// CHANGED: bloodReport slice state
export interface BloodReportState {
  stats: BloodReportStats
  topHospitals: HospitalSupply[]
  partners: PartnerHospital[]
  isLoading: boolean
  isError: string | null
}
