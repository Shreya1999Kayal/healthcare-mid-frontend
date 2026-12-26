import type {
  CampReportBank,
  CampReportByBloodGroup,
  CampReportRow,
  CampReportStats,
} from "../../../type/blood/campType/CampReport.type"

// CHANGED: campReport slice state
export interface CampReportState {
  stats: CampReportStats
  byBloodGroup: CampReportByBloodGroup
  perCamp: CampReportRow[]
  byBank: CampReportBank[]
  isLoading: boolean
  isError: string | null
}

export interface CampReportCampsTableProps {
  rows: CampReportRow[]
}

export interface CampReportBanksListProps {
  banks: CampReportBank[]
}
