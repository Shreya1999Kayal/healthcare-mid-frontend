import { Bar, Line } from "react-chartjs-2"
import {
  campAxisOptions,
  campChartColors,
  campTooltipOptions,
  isAllZero,
} from "../../../services/helper/blood/campHelper/campChart.helper"
import type { CampMonthlyChartProps } from "../../../types/interface/blood/campInterface/CampDashboard.interface"

// CHANGED: new file - one chart for monthly units (line) and monthly camps (bar)
const CampMonthlyChart = ({ labels, values, label, type }: CampMonthlyChartProps) => {
  if (isAllZero(values)) {
    return <p className="py-16 text-center text-sm text-blood-muted">No data yet</p>
  }

  const data = {
    labels,
    datasets: [
      {
        label,
        data: values,
        borderColor: campChartColors.primary,
        backgroundColor: type === "line" ? "rgba(224, 11, 11, 0.15)" : campChartColors.muted,
        fill: type === "line",
        tension: 0.3,
        borderRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: campTooltipOptions },
    scales: { x: campAxisOptions, y: { ...campAxisOptions, beginAtZero: true } },
  }

  return (
    <div className="h-64">{type === "line" ? <Line data={data} options={options} /> : <Bar data={data} options={options} />}</div>
  )
}

export default CampMonthlyChart
