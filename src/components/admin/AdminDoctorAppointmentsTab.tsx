import { useEffect } from "react"
import {
  adminAppointmentStatusStyles,
  adminCellClass,
  adminDoctorPaymentStyles,
  adminRowClass,
} from "../../constants/adminConstants/adminManagement.constants"
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux"
import { formatAdminDate } from "../../services/helper/adminHelper/adminDashboard.helper"
import { getAdminDoctorSectionThunk } from "../../store/slice/adminDoctorDetails.slice"
import type { AdminHospitalTabProps } from "../../types/interface/adminInterface/AdminManagement.interface"
import AdminDoctorSection from "./AdminDoctorSection"
import AdminStatusBadge from "./AdminStatusBadge"
import AdminTable from "./AdminTable"

// CHANGED: new file, real bookings of this doctor
const AdminDoctorAppointmentsTab = ({ userId }: AdminHospitalTabProps) => {
  const dispatch = useAppDispatch()
  const { appointments } = useAppSelector((state) => state.adminDoctorDetails)

  useEffect(() => {
    dispatch(getAdminDoctorSectionThunk({ userId, section: "appointments" }))
  }, [dispatch, userId])

  // API sends oldest first -> copy and reverse, so the newest is on top
  const rows = [...appointments].reverse()

  return (
    <AdminDoctorSection section="appointments" isEmpty={rows.length === 0} emptyText="No appointments yet.">
      <AdminTable headers={["Patient", "Date", "Chamber", "Reason", "Fee", "Payment", "Status"]} isEmpty={false}>
        {rows.map((item) => (
          <tr key={item.id} className={adminRowClass}>
            <td className={adminCellClass}>
              <p className="font-semibold text-admin-text">{item.patient ? item.patient.name : "Patient removed"}</p>
              <p className="text-xs text-admin-muted">{item.patient ? item.patient.email : ""}</p>
            </td>
            <td className={`${adminCellClass} text-admin-text`}>
              {formatAdminDate(item.date)}
              <p className="text-xs text-admin-muted">{item.time}</p>
            </td>
            <td className={`${adminCellClass} text-admin-text`}>{item.chamber ? item.chamber.name : "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>{item.reason || "—"}</td>
            <td className={`${adminCellClass} text-admin-text`}>₹{item.fee}</td>
            <td className={adminCellClass}>
              <AdminStatusBadge style={adminDoctorPaymentStyles[item.paymentStatus]} />
            </td>
            <td className={adminCellClass}>
              <AdminStatusBadge style={adminAppointmentStatusStyles[item.status]} />
              {item.status === "cancelled" && (
                <p className="mt-1 text-xs text-admin-muted">
                  {item.cancelledBy && `by ${item.cancelledBy}`} {item.cancelReason && `(${item.cancelReason})`}
                </p>
              )}
            </td>
          </tr>
        ))}
      </AdminTable>
    </AdminDoctorSection>
  )
}

export default AdminDoctorAppointmentsTab
