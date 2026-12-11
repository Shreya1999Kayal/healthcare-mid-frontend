import type { LucideIcon } from "lucide-react"
import type { BreakdownItem, HospitalReport, ReportKpi, ReportPeriod, TopDoctor, TrendPoint } from "../../type/hospitalType/HospitalReport.type" // CHANGED: + HospitalReport, ReportPeriod

export interface ReportKpiCardProps {
  kpi: ReportKpi
  icon: LucideIcon
}

export interface TrendChartProps {
  title: string
  points: TrendPoint[]
}

export interface BreakdownBarsProps {
  title: string
  items: BreakdownItem[]
  suffix?: string // text after the value, e.g. "%"
  max?: number // full bar width; default = biggest value
  showShare?: boolean // show "% of total" next to the value
}

export interface TopDoctorsTableProps {
  doctors: TopDoctor[]
}

// CHANGED: Reports state (everything in Redux, no useState)
export interface HospitalReportState {
  isLoading: boolean
  isError: string | null
  report: HospitalReport
  period: ReportPeriod
}
