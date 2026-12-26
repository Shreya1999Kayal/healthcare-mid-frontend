import { Bar } from "react-chartjs-2"
import { campAxisOptions, campChartColors, campTooltipOptions, isAllZero } from "../../../services/helper/blood/campHelper/campChart.helper"
const DonorMonthlyChart = ({ labels, values }: { labels: string[]; values: number[] }) => {
 if (isAllZero(values)) return <p className="py-16 text-center text-sm text-blood-muted">No donation data yet</p>
 const data = { labels, datasets: [{ label: "Donations", data: values, backgroundColor: campChartColors.primary, borderRadius: 6 }] }
 const options = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: campTooltipOptions }, scales: { x: campAxisOptions, y: { ...campAxisOptions, beginAtZero: true } } }
 return <div className="h-64"><Bar data={data} options={options}/></div>
}
export default DonorMonthlyChart
