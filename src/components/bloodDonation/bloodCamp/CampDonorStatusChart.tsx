import { Doughnut } from "react-chartjs-2"
import {
  campChartColors,
  campLegendOptions,
  campTooltipOptions,
  isAllZero,
} from "../../../services/helper/blood/campHelper/campChart.helper"
import type { CampDonorStatusChartProps } from "../../../types/interface/blood/campInterface/CampDashboard.interface"

// CHANGED: new file - doughnut chart: registered / donated / deferred donors
const CampDonorStatusChart = ({ donorStatus }: CampDonorStatusChartProps) => {
  const values = [donorStatus.registered, donorStatus.donated, donorStatus.deferred]

  if (isAllZero(values)) {
    return <p className="py-16 text-center text-sm text-blood-muted">No data yet</p>
  }

  const data = {
    labels: ["Registered", "Donated", "Deferred"],
    datasets: [
      {
        data: values,
        backgroundColor: [campChartColors.soft, campChartColors.primary, campChartColors.muted],
        borderColor: "#ffffff",
        borderWidth: 2,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { ...campLegendOptions, position: "bottom" as const }, tooltip: campTooltipOptions },
  }

  return (
    <div className="h-64">
      <Doughnut data={data} options={options} />
    </div>
  )
}

export default CampDonorStatusChart
