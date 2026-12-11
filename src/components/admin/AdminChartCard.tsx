import { adminChartCardClass } from "../../constants/adminConstants/adminDashboard.constants" // CHANGED: was adminCardClass
import type { AdminChartCardProps } from "../../types/interface/adminInterface/AdminDashboard.interface"

// card with a title and a fixed-height box for one chart
const AdminChartCard = ({ title, children }: AdminChartCardProps) => {
  return (
    <article className={adminChartCardClass}> {/* CHANGED: dark card, so the light chart text shows */}
      <h2 className="mb-4 text-base font-bold text-admin-text">{title}</h2> {/* CHANGED: was text-white, now the theme text colour */}
      <div className="h-72">{children}</div>
    </article>
  )
}

export default AdminChartCard
