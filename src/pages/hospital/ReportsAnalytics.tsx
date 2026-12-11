import { useEffect } from "react" // CHANGED: useState removed
import { Download, Printer } from "lucide-react"
import { useOutletContext } from "react-router-dom"
import BreakdownBars from "../../components/hospital/BreakdownBars"
import ReportKpiCard from "../../components/hospital/ReportKpiCard"
import TopDoctorsTable from "../../components/hospital/TopDoctorsTable"
import TrendChart from "../../components/hospital/TrendChart"
import { kpiIcons, reportPeriods } from "../../constants/hospitalConstants/hospitalReport.constants" // CHANGED: mock hospitalReports removed
import { addOutcomeColors, buildReportCsv, downloadCsv } from "../../services/helper/hospitalHelper/hospitalReport.helper" // CHANGED: + addOutcomeColors
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux" // CHANGED
import { getHospitalReportThunk, setReportPeriod } from "../../store/slice/hospitalReport.slice" // CHANGED
import type { HospitalOutletContext } from "../../types/interface/hospitalInterface/HospitalDashboard.interface"

const ReportsAnalytics = () => {
  const { hospital } = useOutletContext<HospitalOutletContext>()
  const dispatch = useAppDispatch() // CHANGED
  const { report, period, isLoading, isError } = useAppSelector((state) => state.hospitalReport) // CHANGED: from the API

  // CHANGED: load the report again whenever the period changes
  useEffect(() => {
    dispatch(getHospitalReportThunk(period))
  }, [dispatch, period])

  const periodLabel = reportPeriods.find((option) => option.value === period)?.label ?? ""
  const outcomes = addOutcomeColors(report.appointmentOutcomes) // CHANGED: colours added here

  const downloadReport = () => {
    const csv = buildReportCsv(report, periodLabel, hospital.name)
    downloadCsv(`${hospital.name} - ${periodLabel}.csv`, csv)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-hospital-navy md:text-3xl">Reports and analytics</h1>
          <p className="text-sm text-hospital-muted">Patients, beds, appointments and revenue at a glance.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={downloadReport}
            disabled={report.kpis.length === 0} // CHANGED: nothing to download yet
            className="flex items-center gap-2 rounded-md bg-hospital-primary px-4 py-2 text-sm font-semibold text-white hover:bg-hospital-primary-dark disabled:opacity-50"
          >
            <Download size={16} /> Download CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-md border border-hospital-primary bg-white px-4 py-2 text-sm font-semibold text-hospital-primary-dark hover:bg-hospital-bg-soft"
          >
            <Printer size={16} /> Print
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {reportPeriods.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => dispatch(setReportPeriod(option.value))} // CHANGED: Redux, not useState
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              period === option.value
                ? "bg-hospital-primary text-white"
                : "border border-hospital-border bg-white text-hospital-navy hover:bg-hospital-bg"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* CHANGED: API error */}
      {isError && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-semibold text-red-600" role="alert">
          {isError}
        </p>
      )}

      {/* CHANGED: loading state */}
      {isLoading && <p className="text-sm text-hospital-muted">Loading report...</p>}

      {!isLoading && report.kpis.length > 0 && (
        <div className="print-area flex flex-col gap-6">
          <p className="text-sm font-semibold text-hospital-muted">
            {hospital.name} · {periodLabel} · compared with the period before
          </p>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {report.kpis.map((kpi) => (
              <ReportKpiCard key={kpi.key} kpi={kpi} icon={kpiIcons[kpi.key]} />
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <TrendChart title="Appointments and admissions" points={report.trend} />
            </div>
            <BreakdownBars title="Appointment outcomes" items={outcomes} showShare /> {/* CHANGED: coloured outcomes */}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <BreakdownBars title="Patients by department" items={report.departments} showShare />
            <BreakdownBars title="Bed occupancy by type" items={report.bedOccupancy} suffix="%" max={100} />
          </div>

          <TopDoctorsTable doctors={report.topDoctors} />
        </div>
      )}
    </div>
  )
}

export default ReportsAnalytics