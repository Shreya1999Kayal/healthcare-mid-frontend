import type { CampCollectionUnits } from "../../../type/blood/campType/CampCollection.type"
import type {
  CampDashboardCamp,
  CampDashboardData,
  CampDashboardDonorStatus,
  CampDashboardHandover,
} from "../../../type/blood/campType/CampDashboard.type"

// CHANGED: new file - campDashboard slice state
export interface CampDashboardState extends CampDashboardData {
  isLoading: boolean
  isError: string | null
}

export interface CampBloodGroupChartProps {
  unitsByGroup: CampCollectionUnits
}

export interface CampDonorStatusChartProps {
  donorStatus: CampDashboardDonorStatus
}

export interface CampMonthlyChartProps {
  labels: string[]
  values: number[]
  label: string
  type: "line" | "bar"
}

export interface CampDashboardCampListProps {
  title: string
  camps: CampDashboardCamp[]
  emptyText: string
  bankId: string
}

export interface CampDashboardHandoversProps {
  handovers: CampDashboardHandover[]
  bankId: string
}
