import { Bar } from "react-chartjs-2"
import type { AdminBarChartProps } from "../../types/interface/adminInterface/AdminDashboard.interface"

// CHANGED: new file, one or more bar sets (verification needs 3, revenue needs 2)
const AdminBarChart = ({ labels, datasets, prefix = "" }: AdminBarChartProps) => {
  return (
    <Bar
      data={{
        labels,
        datasets: datasets.map((item) => ({
          label: item.label,
          data: item.data,
          backgroundColor: item.color,
          borderRadius: 6,
        })),
      }}
      options={{
        plugins: {
          legend: { display: datasets.length > 1 }, // one bar set needs no legend
          tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ${prefix}${context.parsed.y}` } },
        },
        scales: { y: { beginAtZero: true, ticks: { precision: 0, callback: (value) => `${prefix}${value}` } } },
      }}
    />
  )
}

export default AdminBarChart
