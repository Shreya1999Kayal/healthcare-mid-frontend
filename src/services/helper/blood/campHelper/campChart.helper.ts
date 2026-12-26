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

// CHANGED: new file. Import once in CampDashboard.tsx (registers the chart parts)
ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Filler, Tooltip, Legend)

// Chart.js needs real colours, not Tailwind classes -> blood theme colours written here
export const campChartColors = {
  primary: "#e00b0b",
  muted: "#8c6c6c",
  soft: "#f3c4c4",
  text: "#475569",
  grid: "#f1e5e5",
}

// CHANGED: admin chart.helper sets dark colours on ChartJS.defaults, so every camp chart sets its own light colours here
export const campLegendOptions = {
  labels: { color: campChartColors.text },
}

export const campTooltipOptions = {
  backgroundColor: "#ffffff",
  titleColor: "#1e293b",
  bodyColor: campChartColors.text,
  borderColor: campChartColors.soft,
  borderWidth: 1,
}

export const campAxisOptions = {
  ticks: { color: campChartColors.text, precision: 0 },
  grid: { color: campChartColors.grid },
}

// true = every value is 0 (show "No data yet" instead of an empty chart)
export const isAllZero = (values: number[]) => values.reduce((sum, value) => sum + value, 0) === 0
