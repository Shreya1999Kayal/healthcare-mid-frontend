import { useEffect } from "react"
import "../../services/helper/common/chart.helper" // CHANGED: registers Chart.js + dark defaults (once)
import AdminPageHeader from "../../components/admin/AdminPageHeader"
import AdminSummaryCard from "../../components/admin/AdminSummaryCard"
import AdminChartCard from "../../components/admin/AdminChartCard"
import AdminLineChart from "../../components/admin/AdminLineChart"
import AdminBarChart from "../../components/admin/AdminBarChart"
import AdminDoughnutChart from "../../components/admin/AdminDoughnutChart"
import { adminCardClass, adminStatCards } from "../../constants/adminConstants/adminDashboard.constants"
import { chartColors } from "../../services/helper/common/chart.helper"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { getAdminDashboardThunk } from "../../store/slice/adminDashboard.slice"

// CHANGED: new page, counts + charts from GET /admin/dashboard (no useState)
const AdminDashboard = () => {
  const dispatch = useAppDispatch()
  const { stats, charts, isLoading, error } = useAppSelector((state) => state.adminDashboard)

  // load once
  useEffect(() => {
    dispatch(getAdminDashboardThunk())
  }, [dispatch])

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Dashboard" subtitle="Overview of Seva" />

      {isLoading ? (
        <p className={`${adminCardClass} text-center text-sm text-admin-muted`}>Loading…</p>
      ) : error ? (
        <p className={`${adminCardClass} text-center text-sm font-semibold text-red-600`}>{error}</p>
      ) : (
        <>
          {/* summary cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {adminStatCards.map((card) => (
              <AdminSummaryCard
                key={card.key}
                label={card.label}
                hint={card.hint}
                icon={card.icon}
                value={card.isMoney ? `₹${stats[card.key]}` : stats[card.key]}
              />
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <AdminChartCard title="Appointments per month">
              <AdminLineChart
                labels={charts.appointmentsByMonth.labels}
                data={charts.appointmentsByMonth.data}
                label="Appointments"
                color={chartColors.primary}
              />
            </AdminChartCard>
            <AdminChartCard title="Users by role">
              <AdminDoughnutChart labels={charts.usersByRole.labels} data={charts.usersByRole.data} />
            </AdminChartCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <AdminChartCard title="Revenue per month">
              <AdminBarChart
                labels={charts.revenueByMonth.labels}
                prefix="₹"
                datasets={[
                  { label: "Admin earnings", data: charts.revenueByMonth.data, color: chartColors.primary },
                  { label: "Total collected", data: charts.revenueByMonth.collected, color: chartColors.green },
                ]}
              />
            </AdminChartCard>
            <AdminChartCard title="Appointment status">
              <AdminDoughnutChart labels={charts.appointmentStatus.labels} data={charts.appointmentStatus.data} />
            </AdminChartCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <AdminChartCard title="Verification status">
              <AdminBarChart
                labels={charts.verificationStatus.labels}
                datasets={[
                  { label: "Pending", data: charts.verificationStatus.pending, color: chartColors.orange },
                  { label: "Approved", data: charts.verificationStatus.approved, color: chartColors.green },
                  { label: "Rejected", data: charts.verificationStatus.rejected, color: chartColors.red },
                ]}
              />
            </AdminChartCard>
            <AdminChartCard title="Blood stock (units)">
              <AdminBarChart
                labels={charts.bloodStock.labels}
                datasets={[{ label: "Units", data: charts.bloodStock.data, color: chartColors.red }]}
              />
            </AdminChartCard>
          </div>

          <AdminChartCard title="New registrations per month">
            <AdminLineChart
              labels={charts.registrationsByMonth.labels}
              data={charts.registrationsByMonth.data}
              label="Registrations"
              color={chartColors.green}
            />
          </AdminChartCard>
        </>
      )}
    </div>
  )
}

export default AdminDashboard
