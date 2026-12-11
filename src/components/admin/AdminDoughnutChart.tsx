import { Doughnut } from "react-chartjs-2"
import { doughnutColors } from "../../services/helper/common/chart.helper"
import type { AdminDoughnutChartProps } from "../../types/interface/adminInterface/AdminDashboard.interface"

// CHANGED: new file, doughnut with the legend at the bottom
const AdminDoughnutChart = ({ labels, data }: AdminDoughnutChartProps) => {
  return (
    <Doughnut
      data={{ labels, datasets: [{ data, backgroundColor: doughnutColors, borderWidth: 0 }] }}
      options={{ cutout: "65%", plugins: { legend: { position: "bottom" } } }}
    />
  )
}

export default AdminDoughnutChart
