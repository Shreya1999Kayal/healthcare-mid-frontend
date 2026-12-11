import { Activity, BedDouble, CalendarCheck, IndianRupee, Siren, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { HospitalReport, KpiKey, ReportPeriod } from "../../types/type/hospitalType/HospitalReport.type" // CHANGED: BreakdownItem removed

export const reportPeriods: { value: ReportPeriod; label: string }[] = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "year", label: "Last 6 months" },
]

export const kpiIcons: Record<KpiKey, LucideIcon> = {
  patients: Users,
  appointments: CalendarCheck,
  admissions: BedDouble,
  emergency: Siren,
  occupancy: Activity,
  revenue: IndianRupee,
}

// CHANGED: bar colour by the outcome label the API sends
export const outcomeColors: Record<string, string> = {
  Completed: "bg-emerald-500",
  Confirmed: "bg-sky-500",
  Pending: "bg-amber-500",
  Cancelled: "bg-red-500",
}

// CHANGED: empty report until the API answers (mock hospitalReports + outcomes() removed)
export const emptyHospitalReport: HospitalReport = {
  kpis: [],
  trend: [],
  departments: [],
  appointmentOutcomes: [],
  bedOccupancy: [],
  topDoctors: [],
}
