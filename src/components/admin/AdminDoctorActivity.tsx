import { useEffect } from "react"
import { CalendarCheck, CalendarDays, CircleCheck, CircleX, Clock, IndianRupee, UserX, Users } from "lucide-react"
import { adminCardClass } from "../../constants/adminConstants/adminDashboard.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { chartColors } from "../../services/helper/common/chart.helper" // also registers Chart.js
import { getAdminDoctorSectionThunk } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import StarRating from "../doctor/StarRating"
import AdminBarChart from "./AdminBarChart"
import AdminChartCard from "./AdminChartCard"
import AdminDoctorSection from "./AdminDoctorSection"
import AdminSummaryCard from "./AdminSummaryCard"

// CHANGED: new file, real numbers for the Overview tab
const AdminDoctorActivity = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { stats, reviews } = useAppSelector((state) => state.adminDoctorDetails)

  useEffect(() => {
    dispatch(getAdminDoctorSectionThunk({ userId, section: "stats" }))
    dispatch(getAdminDoctorSectionThunk({ userId, section: "reviews" }))
  }, [dispatch, userId])

  return (
    <>
      <AdminDoctorSection section="stats" isEmpty={!stats} emptyText="No activity yet.">
        {stats && (
          <>
            {/* average review */}
            <section className={`${adminCardClass} flex flex-wrap items-center gap-4`}>
              <p className="text-4xl font-extrabold text-admin-text">
                {stats.reviewsCount > 0 ? stats.rating.toFixed(1) : "—"}
              </p>
              <div>
                <p className="mb-1 text-sm font-semibold text-admin-text">Average review</p>
                <StarRating rating={stats.rating} />
                <p className="mt-1 text-xs text-admin-muted">
                  {stats.reviewsCount > 0 ? `From ${stats.reviewsCount} approved reviews` : "No reviews yet"}
                </p>
              </div>
            </section>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <AdminSummaryCard label="Appointments" value={stats.appointments.total} hint="All bookings" icon={CalendarDays} />
              <AdminSummaryCard label="Today" value={stats.today} hint="Booked for today" icon={CalendarCheck} />
              <AdminSummaryCard
                label="Open"
                value={stats.appointments.pending + stats.appointments.confirmed}
                hint="Pending and confirmed"
                icon={Clock}
              />
              <AdminSummaryCard label="Completed" value={stats.appointments.completed} hint="Visit done" icon={CircleCheck} />
              <AdminSummaryCard label="Cancelled" value={stats.appointments.cancelled} hint="Cancelled bookings" icon={CircleX} />
              <AdminSummaryCard label="No-show" value={stats.appointments.noShow} hint="Patient didn't come" icon={UserX} />
              <AdminSummaryCard label="Patients treated" value={stats.patientsTreated} hint="Completed visits" icon={Users} />
              <AdminSummaryCard label="Earnings" value={`₹${stats.earnings}`} hint="Doctor's share, paid" icon={IndianRupee} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <AdminChartCard title="Appointments in the last 7 days">
                <AdminBarChart
                  labels={stats.weekly.map((item) => item.day)}
                  datasets={[
                    {
                      label: "Appointments",
                      data: stats.weekly.map((item) => item.appointments),
                      color: chartColors.primary,
                    },
                  ]}
                />
              </AdminChartCard>

              <section className={adminCardClass}>
                <h2 className="mb-3 text-base font-bold text-admin-text">Patients treated by chamber</h2>
                {stats.patientsByChamber.length === 0 && <p className="text-sm text-admin-muted">No chambers yet.</p>}
                {stats.patientsByChamber.map((chamber) => (
                  <div key={chamber.id} className="mb-2 flex justify-between rounded-lg bg-admin-bg px-3 py-2 text-sm">
                    <span className="text-admin-text">{chamber.hospital || "Hospital removed"}</span>
                    <span className="font-semibold text-admin-text">{chamber.patients}</span>
                  </div>
                ))}
              </section>
            </div>
          </>
        )}
      </AdminDoctorSection>

      {/* API sends newest first -> first 3 */}
      <AdminDoctorSection section="reviews" isEmpty={reviews.length === 0} emptyText="No approved reviews yet.">
        <section className={adminCardClass}>
          <h2 className="mb-3 text-lg font-bold text-admin-text">Latest reviews</h2>
          <div className="grid gap-3 lg:grid-cols-3">
            {reviews.slice(0, 3).map((review) => (
              <div key={review.id} className="rounded-lg bg-admin-bg px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-admin-text">{review.patient}</p>
                  <StarRating rating={review.rating} size={14} />
                </div>
                <p className="my-1 text-sm text-admin-text">{review.comment}</p>
                <p className="text-xs text-admin-muted">
                  {review.chamberName} · {formatAdminDate(review.date)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </AdminDoctorSection>
    </>
  )
}

export default AdminDoctorActivity
