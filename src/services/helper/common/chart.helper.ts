import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js"

// CHANGED: new file. Import once in AdminDashboard.tsx (registers the chart parts + dark defaults)
ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Filler, Tooltip, Legend)

// Chart.js needs real colours, not Tailwind classes, so the admin theme colours are written here
// CHANGED: same colours as admin.theme.css
export const chartColors = {
  primary: "#7367f0",
  green: "#28c76f",
  orange: "#ff9f43",
  red: "#ea5455",
}

// doughnut slices (users by role has 6)
export const doughnutColors = [
  chartColors.primary,
  chartColors.green,
  chartColors.orange,
  chartColors.red,
  "#06b6d4",
  "#a855f7",
]

// dark defaults
ChartJS.defaults.color = "#94a3b8" // CHANGED: muted axis/legend text
ChartJS.defaults.borderColor = "#2c3462" // CHANGED: grid = admin-border
ChartJS.defaults.maintainAspectRatio = false // chart fills the fixed-height box
ChartJS.defaults.plugins.tooltip.backgroundColor = "#1e2547" // CHANGED: admin-card
ChartJS.defaults.plugins.tooltip.titleColor = "#ffffff"
ChartJS.defaults.plugins.tooltip.bodyColor = "#e2e8f0"
