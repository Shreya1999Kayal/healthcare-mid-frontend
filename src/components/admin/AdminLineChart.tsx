import { Line } from "react-chartjs-2"
import type { ScriptableContext } from "chart.js"
import type { AdminLineChartProps } from "../../types/interface/adminInterface/AdminDashboard.interface"

// CHANGED: new file, line with a gradient fill under it
const AdminLineChart = ({ labels, data, label, color }: AdminLineChartProps) => {
  // strong colour at the top, clear at the bottom
  const fillColor = (context: ScriptableContext<"line">) => {
    const { ctx, chartArea } = context.chart
    if (!chartArea) return "transparent" // first draw, size not known yet
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
    gradient.addColorStop(0, `${color}66`)
    gradient.addColorStop(1, `${color}00`)
    return gradient
  }

  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label,
            data,
            borderColor: color,
            backgroundColor: fillColor,
            pointBackgroundColor: color,
            fill: true,
            tension: 0.4,
          },
        ],
      }}
      options={{
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      }}
    />
  )
}

export default AdminLineChart
