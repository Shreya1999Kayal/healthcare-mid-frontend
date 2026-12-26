import { Bar } from "react-chartjs-2"
import {
  campAxisOptions,
  campChartColors,
  campTooltipOptions,
  isAllZero,
} from "../../../services/helper/blood/campHelper/campChart.helper"
import type { CampBloodGroupChartProps } from "../../../types/interface/blood/campInterface/CampDashboard.interface"

// CHANGED: new file - bar chart: units collected per blood group
const CampBloodGroupChart = ({ unitsByGroup }: CampBloodGroupChartProps) => {
  const labels = Object.keys(unitsByGroup)
  const values = Object.values(unitsByGroup)

  if (isAllZero(values)) {
    return <p className="py-16 text-center text-sm text-blood-muted">No data yet</p>
  }

  const data = {
    labels,
    datasets: [{ label: "Units", data: values, backgroundColor: campChartColors.primary, borderRadius: 6 }],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: campTooltipOptions },
    scales: { x: campAxisOptions, y: { ...campAxisOptions, beginAtZero: true } },
  }

  return (
    <div className="h-64">
      <Bar data={data} options={options} />
    </div>
  )
}

export default CampBloodGroupChart
